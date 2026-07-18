import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions";

export async function AppNav() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200 bg-amber-50/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-amber-900">
          Bagel Intelligence Platform
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link href="/" className="rounded-md px-2 py-1 text-amber-900 hover:bg-amber-100">
            Discover
          </Link>
          <Link href="/favorites" className="rounded-md px-2 py-1 text-amber-900 hover:bg-amber-100">
            Favorites
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="rounded-md px-2 py-1 text-amber-900 hover:bg-amber-100">
              Admin
            </Link>
          )}

          {!user ? (
            <>
              <Link href="/login" className="rounded-md border border-amber-300 px-3 py-1 text-amber-900 hover:bg-amber-100">
                Log in
              </Link>
              <Link href="/signup" className="rounded-md bg-amber-600 px-3 py-1 font-medium text-white hover:bg-amber-700">
                Sign up
              </Link>
            </>
          ) : (
            <>
              <span className="hidden text-amber-900 sm:inline">{user.name}</span>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-md border border-amber-300 px-3 py-1 text-amber-900 hover:bg-amber-100"
                >
                  Log out
                </button>
              </form>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

