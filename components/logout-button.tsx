import { logout } from "@/actions/auth";
import { SubmitButton } from "@/components/ui/submit-button";

export function LogoutButton() {
  return (
    <form action={logout}>
      <SubmitButton variant="outline" pendingText="Logging out…">
        Log out
      </SubmitButton>
    </form>
  );
}
