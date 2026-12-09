import AuthForm from "@/components/AuthForm";
import { signUp } from "@/lib/actions";

export default function RegisterPage() {
  return <AuthForm mode="register" action={signUp} />;
}
