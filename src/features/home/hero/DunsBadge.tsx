import { SealFrame } from '../../../shared/ui/DunsSeal';

/** The D&B seal on the first screen. HomeStage slides it in and fades it on scroll. */
export function DunsBadge() {
  return (
    <div className="duns-badge">
      <div className="duns-badge__in">
        <SealFrame />
      </div>
    </div>
  );
}
