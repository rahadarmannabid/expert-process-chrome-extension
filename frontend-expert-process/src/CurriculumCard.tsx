import Button from "./components/Button";
import Card from "./components/Card";
import { Curriculum, Topic } from "./types";

const CurriculumCard = ({ curriculum }: { curriculum: Curriculum }) => {
  return (
    <div className="relative flex max-h-1/2">
      <Card className="flex h-full flex-col">
        <h2 className="mb-4 text-center text-xl font-bold">Topics</h2>
        {/* <input
          type="text"
          placeholder="Search topic"
          className="mb-4 w-full rounded-lg border p-2 text-gray-500"
        /> */}
        <div className="relative overflow-hidden">
          <div className="absolute top-0 bottom-0 left-[15px] w-0.5 bg-gray-300" />
          {/* Topic List */}
          <div className="relative h-full overflow-auto px-4">
            {curriculum.topics.map((topic: Topic) => (
              <div key={topic.name} className="relative mb-4 flex">
                <div className="flex w-full justify-between">
                  <div className="mx-4">
                    <p className="font-semibold">{topic.name}:</p>
                    <p className="text-sm text-gray-600">{topic.description}</p>
                  </div>
                  <Button onClick={() => {}}>Explanation</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CurriculumCard;
