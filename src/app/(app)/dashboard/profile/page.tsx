import { requireSession } from "@/lib/auth/dal";
import { getUser, primaryAddressFor } from "@/lib/data/store";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata = {
  title: "Mi Perfil",
};

export default async function ProfilePage() {
  const session = await requireSession();
  const user = await getUser(session.uid);
  const address = await primaryAddressFor(session.uid);
  return (
    <div>
      <h1 className="text-h1 font-semibold tracking-tight">Mi Perfil</h1>
      <ProfileEditor
        initialUser={user ?? ({ email: session.email } as never)}
        initialAddress={address ?? null}
      />
    </div>
  );
}
