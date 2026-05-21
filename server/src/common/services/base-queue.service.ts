import { Queue, Worker, QueueEvents, Job, JobsOptions } from "bullmq";
import { queueConnection } from "@/common/configs/redis.config";
import { logger } from "../utils/logs/logger";

/**
 * A generic base class for BullMQ Services.
 * Standardizes connection logic, event logging, and graceful shutdown.
 */

/**
  What T represents: The data type for jobs in this queue
  E.g., if T = { userId: string }, each job's data must have a userId field of type string
  This allows strong typing for job data in child classes.
  If no type is provided, it defaults to 'any'.
 */

/**
 * BaseQueueService is an abstract class that provides a standardized way to create
 * and manage BullMQ queues. It handles queue initialization, worker setup,
 * event logging, and graceful shutdown.
 */

export abstract class BaseQueueService<T = any> {
  protected queue: Queue; // Producer
  protected worker?: Worker; // Consumer
  protected events: QueueEvents; // Global event listener
  private isShuttingDown = false; // To prevent multiple shutdowns

  // Initialize the queue and events
  // queueName: Name of the queue
  // concurrency: Number of concurrent jobs the worker can process concurrent jobs means at the same time

  constructor(
    public readonly queueName: string,
    protected concurrency = 1
  ) {
    const config = { connection: queueConnection, prefix: "bull" };

    // 1. Initialize the Queue (Producer)

    this.queue = new Queue(queueName, {
      ...config,
      defaultJobOptions: {
        attempts: 3,
        // backoff: { type: "exponential", delay: 5000 }, // Optional: Exponential backoff for retries
        removeOnComplete: true,
        removeOnFail: { count: 3, age: 300 }, // Keep last 3 failed jobs or jobs failed within 5 minutes
      },
    });

    // 2. Initialize Queue Events (for logging and monitoring)
    this.events = new QueueEvents(queueName, config);
  }

  // Abstract method to be implemented by child classes to define job processing logic
  abstract handler(job: Job<T>): Promise<any>;

  /** Starts the worker to process jobs using the provided handler for this queue.
   * If the worker is already started, it does nothing.
   * This method sets up the worker with the specified concurrency and connects it to the queue.
   * It also calls setupLogging to standardize job lifecycle logging.
   */

  startWorker() {
    if (this.worker) return;

    this.worker = new Worker<T>(this.queueName, (job) => this.handler(job), {
      connection: queueConnection,
      prefix: "bull",
      concurrency: this.concurrency, // Number of concurrent jobs
      lockDuration: 30000,
      autorun: true,
    });

    this.setupLogging();
  }

  //  Provides access to the underlying Queue instance

  public get instance(): Queue {
    return this.queue;
  }

  /**
   * Sets up standardized logging for job lifecycle events: completed, failed, stalled, and worker errors.
   * Logs are prefixed with the queue name for clarity.
   * This method is called internally when the worker is started.
   */

  private setupLogging() {
    if (!this.worker) return;

    this.worker.on("completed", (job) =>
      logger.info(`✅ [${this.queueName}] Completed: ${job.id}`)
    );
    this.worker.on("failed", (job, err) =>
      logger.error(`❌ [${this.queueName}] Failed: ${job?.id}: ${err.message}`)
    );
    this.worker.on("error", (err) =>
      logger.error(`🔥 [${this.queueName}] Critical Worker Error`, err)
    );

    this.events.on("stalled", ({ jobId }) =>
      logger.warn(`⚠️ [${this.queueName}] Stalled: ${jobId}`)
    );
  }

  /**
   * Adds a new job to the queue with the specified name, data, and options.
   * @param name - The name of the job.
   * @param data - The data associated with the job, of type T.
   * @param opts - Optional job options (e.g., delay, priority).
   * @returns A promise that resolves to the added Job instance.
   */
  async addJob(name: string, data: T, opts?: JobsOptions) {
    return this.queue.add(name, data, opts);
  }

  /**
   * Gracefully shuts down the queue service by closing the worker, queue, and event listeners.
   * Ensures that no new jobs are processed and existing jobs are completed before shutdown.
   */
  async shutdown() {
    if (this.isShuttingDown) return;
    this.isShuttingDown = true;
    // Gracefully close worker, queue, and events
    await Promise.all([
      this.worker?.close(),
      this.queue.close(),
      this.events.close(),
    ]);
    logger.info(`🛑 [${this.queueName}] Service offline`);
  }
}
