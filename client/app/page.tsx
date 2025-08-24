import Image from "next/image";
import FileUplode from "./components/Uplodebtn";
export default function Home() {
  return (
  <div className="flex min-h-screen w-screen p-4 ">
    <div className="h-screen w-[40%] border-r-2 flex items-center justify-center ">
      <FileUplode/>
    </div>
    <div className="h-screen w-[60%]"></div>
    
  </div>
  );
}
