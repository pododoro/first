import { BeanDetailScreen } from "@/components/BeanDetailScreen";

export default async function BeanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <BeanDetailScreen beanId={id} />;
}
