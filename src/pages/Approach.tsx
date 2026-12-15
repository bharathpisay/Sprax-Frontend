import { PageHero } from '../components/page/PageHero';
import { MethodWordReel } from '../components/page/HeroArt';
import { PrinciplesSequence } from '../components/approach/PrinciplesSequence';
import { MethodPath } from '../components/approach/MethodPath';
import { EngagementTabs } from '../components/approach/EngagementTabs';
import { Commitments } from '../components/home/Commitments';
import { ClosingCta } from '../components/home/ClosingCta';
import '../components/approach/approach.css';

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
      <Commitments link={{ to: '/services', label: 'Explore the nine services' }} />
      <ClosingCta />
    </>
  );
}
