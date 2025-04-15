import Spotlight from "./components/SpotLight";
import { useCurriculumContext } from "./context/CurriculumContext";

const Curriculum = () => {
  const { getSelectedCurriculum } = useCurriculumContext();
  const selectedCurriculum = getSelectedCurriculum();
  if (!selectedCurriculum) return;


  
  return (
    <>
      <Spotlight svgId={selectedCurriculum.svgId} />
    </>
  );
};

export default Curriculum;
