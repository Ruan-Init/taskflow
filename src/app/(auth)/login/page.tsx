import AuthForm from "@/components/AuthForm";
import { logIn } from "@/lib/actions";

export default function LoginPage() {
  return <AuthForm mode="login" action={logIn} />;
}
