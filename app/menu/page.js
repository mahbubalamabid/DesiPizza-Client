import { Suspense } from "react";
import BrowseMenuClient from "../../components/BrowseMenuClient";

export const metadata = {
  title: "Browse Menu",
};

export default function BrowseMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center">
          <span className="loading loading-spinner loading-lg text-red-600" />
        </div>
      }
    >
      <BrowseMenuClient />
    </Suspense>
  );
}
