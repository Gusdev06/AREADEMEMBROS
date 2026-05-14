import { notFound } from 'next/navigation';
import { findOrderbumpBySlug, ORDERBUMPS } from '../lib/data';
import OrderbumpView from './orderbump-view';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return ORDERBUMPS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = findOrderbumpBySlug(slug);
  return {
    title: lesson ? `Aula premium · gustagoat.ia` : 'No encontrado',
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = findOrderbumpBySlug(slug);
  if (!lesson) notFound();
  return <OrderbumpView lesson={lesson} />;
}
