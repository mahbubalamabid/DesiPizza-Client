import { Suspense } from "react";
import LoginForm from "../../components/LoginForm";

export const metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-red-600" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
