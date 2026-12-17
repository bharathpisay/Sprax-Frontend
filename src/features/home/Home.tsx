import { HomeStage } from './hero/HomeStage';
import { ProductsGallery } from './ProductsGallery';
import { ServicesRow } from './ServicesRow';
import { MethodOrbit } from './MethodOrbit';
import { Commitments } from '../../shared/sections/Commitments';
import { ClosingCta } from '../../shared/sections/ClosingCta';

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
