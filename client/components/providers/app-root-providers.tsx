"use client";
import { ViewTransitions } from "next-view-transitions";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { StoreProvider } from "@/data-access/redux-service";
import { Toaster } from "sonner";
import { SocketProvider } from "./socket-provider";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="font-sans flex min-h-screen w-full bg-[#EEF1F6] text-slate-800">
      <main className="flex w-full flex-col">{children}</main>
    </div>
  );
};

export const AppRootProviders = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string;
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <StoreProvider>
        <SocketProvider>
          <NuqsAdapter>
            <ViewTransitions>
              <Toaster
                position="top-right"
                expand={false}
                richColors={true}
                toastOptions={{
                  style: { top: "20px" },
                }}
              />
              <AppLayout>{children}</AppLayout>
            </ViewTransitions>
          </NuqsAdapter>
        </SocketProvider>
      </StoreProvider>
    </GoogleOAuthProvider>
  );
};
