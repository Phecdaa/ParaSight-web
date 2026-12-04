import useLenis from '../hooks/useLenis.js';
import ScrollProgress from './landing/ScrollProgress.jsx';
import HeroDevelop from './landing/HeroDevelop.jsx';
import PlateGallery from './landing/PlateGallery.jsx';
import CompareStudio from './landing/CompareStudio.jsx';
import NumbersAndModes from './landing/NumbersAndModes.jsx';

export default function LandingPage({ onEnterWorkspace, onLaunchSpecimen }) {
  useLenis();

  return (
    <div className="flex flex-col bg-[#F5F5F2] text-[#0B0C0E]">
      <ScrollProgress />
      <HeroDevelop
        onEnterWorkspace={onEnterWorkspace}
        onLaunchSpecimen={onLaunchSpecimen}
      />
      <PlateGallery onLaunchSpecimen={onLaunchSpecimen} />
      <CompareStudio />
      <NumbersAndModes
        onEnterWorkspace={onEnterWorkspace}
        onLaunchSpecimen={onLaunchSpecimen}
      />
    </div>
  );
}
