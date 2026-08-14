interface AuthShellProps {
  children: React.ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="auth-screen relative w-full overflow-x-hidden">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-red-500 via-red-600 to-orange-500"
        aria-hidden
      />
      <div className="flex min-h-[100dvh] min-h-[100svh] w-full items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-md shrink-0 rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
