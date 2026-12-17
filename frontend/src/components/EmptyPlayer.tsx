import { HiOutlineFolderOpen } from "react-icons/hi";

interface IProps {}

export default function EmptyPlayer(_props: IProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-gray-600/50 bg-gray-800/10">
        <HiOutlineFolderOpen className="text-4xl text-gray-400" />
      </div>
    </div>
  );
}
