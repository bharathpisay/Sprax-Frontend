import { HomeStage } from '../components/hero/HomeStage';
import { ProductsShowcase } from '../components/home/ProductsShowcase';
import { ServicesGallery } from '../components/home/ServicesGallery';
import { Disciplines } from '../components/home/Disciplines';
import { MethodOrbit } from '../components/home/MethodOrbit';
import { Commitments } from '../components/home/Commitments';
import { ClosingCta } from '../components/home/ClosingCta';

export function Home() {
  return (
    <>
      <HomeStage />
      <ProductsShowcase />
      <ServicesGallery />
      <Disciplines />
      <MethodOrbit />
      <Commitments />
      <ClosingCta />
    </>
  );
}
