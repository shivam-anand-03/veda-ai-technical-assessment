
import { BaseQueueService } from "@/common/services/base-queue.service";
import { logger } from "../utils/logs/logger";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import assessmentQueue from "./assessment.queue";


export type QueueKey = "email" | "assessment";

/**
 * QueueManager Class
 * 
 * Manages all background job queues in the application using the Singleton pattern.
 * Ensures:
 * - Only one queue manager instance exists
 * - Centralized control over all queues
 * - Proper initialization and shutdown
 * - Type-safe queue access
 */
class QueueManager {
  // Singleton instance - holds the only instance of QueueManager in the app
  private static instance: QueueManager;

  // Map of all registered queues
  // Key: queue name (e.g., "email")
  // Value: BaseQueueService instance
  private queues = new Map<QueueKey, BaseQueueService>();

  // Flag to prevent re-initialization
  // Once initialized, subsequent initialize() calls do nothing
  private isInitialized = false;

  /**
   * Private constructor enforces singleton pattern
   * Users must call getInstance() to get the instance
   */
  private constructor() {}

  /**
   * Get the singleton instance of QueueManager
   * 
   * Follows the singleton pattern:
   * - First call creates the instance
   * - Subsequent calls return the same instance
   * 
   * USAGE:
   * ```
   * const manager = QueueManager.getInstance();
   * ```
   * 
   * @returns The singleton QueueManager instance
   */
  public static getInstance(): QueueManager {
    if (!QueueManager.instance) {
      QueueManager.instance = new QueueManager();
    }
    return QueueManager.instance;
  }

  /**
   * Initialize all queue services and register them
   * 
   * This method is IDEMPOTENT - it will only run once. Subsequent calls do nothing.
   * 
   * WHAT HAPPENS:
   * 1. Checks if already initialized
   * 2. If yes: returns early (prevents double initialization)
   * 3. If no: registers all queue services in the queues map
   * 4. Sets isInitialized flag
   * 5. Logs initialization completion
   * 
   * ADD NEW QUEUES HERE:
   * When adding a new queue type:
   * ```
   * this.queues.set("email", emailQueue);
   * this.queues.set("sms", smsQueue);      // <-- Add here
   * this.queues.set("notifications", notificationQueue);
   * ```
   */
  private initialize() {
    // Prevent re-initialization
    if (this.isInitialized) return;

    this.queues.set("assessment", assessmentQueue);
    
    // Mark as initialized to prevent re-initialization
    this.isInitialized = true;

    logger.info("📦 Queues initialized");
  }

  public startWorkers() {
    this.initialize();
    // Start worker for each registered queue
    this.queues.forEach((q) => q.startWorker());
    logger.info("⚙️ Workers active");
  }

  /**
   * Gracefully shutdown all queue workers
   * 
   * This method:
   * 1. Logs shutdown start
   * 2. Waits for all workers to stop gracefully
   * 3. Clears the queues map
   * 4. Resets initialization flag
   * 
   * USAGE - Call this during server graceful shutdown:
   * ```
   * import { stopAllWorkers } from '@/common/queue/queue-manager';
   * 
   * process.on('SIGTERM', async () => {
   *   await stopAllWorkers();
   *   process.exit(0);
   * });
   * ```
   * 
   * IMPORTANT:
   * - Always call this before exiting the server
   * - Prevents job loss and database connection leaks
   * - Workers finish current jobs before stopping
   */
  public async shutdownAll() {
    logger.info("🛑 Shutting down all queues...");
    // Wait for all queues to shut down gracefully
    const shutdowns = Array.from(this.queues.values()).map((q) => q.shutdown());
    await Promise.all(shutdowns);
    // Clean up
    this.queues.clear();
    this.isInitialized = false;
  }

  /**
   * Get BullMQ adapters for all queues
   * 
   * Used for integration with Bull Board (UI dashboard for monitoring).
   * Returns adapters for all registered queues so Bull Board can connect.
   * 
   * USAGE - Setup Bull Board dashboard:
   * ```
   * import { queueManager } from '@/common/queue/queue-manager';
   * const { router } = createBullBoard({
   *   queues: queueManager.getAdapters(),
   * });
   * app.use('/admin/queues', router);
   * ```
   * 
   * @returns Array of BullMQAdapter instances (one per queue)
   */
  public getAdapters(): BullMQAdapter[] {
    this.initialize();
    return Array.from(this.queues.values()).map(
      (service) => new BullMQAdapter(service.instance),
    );
  }

  /**
   * Get a specific queue by key with type safety
   * 
   * USAGE:
   * ```
   * import { queueManager } from '@/common/queue/queue-manager';
   * const emailQueue = queueManager.get('email');
   * await emailQueue.sendOtp('user@example.com', 'John');
   * ```
   * 
   * @template T - Queue service type
   * @param key - Queue name (must be a QueueKey)
   * @returns Queue service instance cast to type T
   * @throws Error if queue not found
   */
  public get<T extends BaseQueueService>(key: QueueKey): T {
    this.initialize();
    const q = this.queues.get(key);
    if (!q) throw new Error(`Queue ${key} not found`);
    return q as T;
  }
}

/**
 * ============================================================================
 * EXPORTS & HELPER FUNCTIONS
 * ============================================================================
 * 
 * These exports provide convenient ways to use queues throughout the app
 * without having to call QueueManager.getInstance() every time.
 */

/**
 * Singleton instance of QueueManager
 * 
 * USAGE:
 * ```
 * import { queueManager } from '@/common/queue/queue-manager';
 * const emailQueue = queueManager.get('email');
 * ```
 */
export const queueManager = QueueManager.getInstance();

/**
 * Start all queue workers on server startup
 * 
 * USAGE:
 * ```
 * import { startAllQueueWorkers } from '@/common/queue/queue-manager';
 * startAllQueueWorkers(); // Call in server initialization
 * ```
 */
export const startAllQueueWorkers = () => queueManager.startWorkers();

/**
 * Stop all queue workers on server shutdown
 * 
 * USAGE:
 * ```
 * import { stopAllWorkers } from '@/common/queue/queue-manager';
 * process.on('SIGTERM', async () => {
 *   await stopAllWorkers();
 *   process.exit(0);
 * });
 * ```
 */
export const stopAllWorkers = () => queueManager.shutdownAll();
