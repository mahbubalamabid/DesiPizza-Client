import MenuItemDetailsClient from "../../../components/MenuItemDetailsClient";

export const metadata = {
  title: "Pizza Details",
};

export default async function MenuItemDetailsPage({ params }) {
  const { id } = await params;

  return <MenuItemDetailsClient id={id} />;
}
