import { HomeStage } from '../components/hero/HomeStage';
import { ProductsGallery } from '../components/home/ProductsGallery';
import { ServicesRow } from '../components/home/ServicesRow';
import { MethodOrbit } from '../components/home/MethodOrbit';
import { Commitments } from '../components/home/Commitments';
import { ClosingCta } from '../components/home/ClosingCta';

export function Home() {
  return (
    <>
      <HomeStage />
      <ProductsGallery />
      <ServicesRow />
      <MethodOrbit />
      <Commitments />
      <ClosingCta />
    </>
  );
}
