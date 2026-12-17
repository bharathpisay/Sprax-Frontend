import { PageHero } from '../../shared/page/PageHero';
import { MethodWordReel } from '../../shared/page/HeroArt';
import { PrinciplesSequence } from './PrinciplesSequence';
import { MethodPath } from './MethodPath';
import { EngagementTabs } from './EngagementTabs';
import { Commitments } from '../../shared/sections/Commitments';
import { ClosingCta } from '../../shared/sections/ClosingCta';
import './approach.css';

export function Approach() {
  return (
    <>
      <PageHero
        eyebrow="Business approach"
        index="Principles · Method · Engagement"
        title="Vision first. *Value* *always.*"
        art={<MethodWordReel />}
        lead={
          <p>
            We begin with where you intend to go, agree what success looks like, and deliver against it with discipline — then keep
            refining long after launch.
          </p>
        }
      />
      <PrinciplesSequence />
      <MethodPath />
      <EngagementTabs />
      <Commitments link={{ to: '/services', label: 'Explore our services' }} />
      <ClosingCta />
    </>
  );
}
