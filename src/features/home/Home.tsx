import { HomeStage } from './hero/HomeStage';
import { ProductsGallery } from './ProductsGallery';
import { MethodOrbit } from './MethodOrbit';
import { Commitments } from '../../shared/sections/Commitments';
import { ClosingCta } from '../../shared/sections/ClosingCta';

export function Home() {
  return (
    <>
      <HomeStage />
      <ProductsGallery />
      <MethodOrbit />
      <Commitments seal />
      <ClosingCta />
    </>
  );
}
