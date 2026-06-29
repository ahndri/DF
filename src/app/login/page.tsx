import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="container flex items-center justify-center min-h-screen">
      <div className="glass-panel p-8 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-6">Login SIPADA</h1>
        <LoginForm />
      </div>
    </main>
  );
}
