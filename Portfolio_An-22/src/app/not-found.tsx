import Link from "next/link";
import { ReadingPage } from "@/components/reading/reading-page";

export default function NotFound() {
  return (
    <ReadingPage>
      <h1 className="font-display text-6xl font-bold uppercase leading-[1.1]">Không có trang này</h1>
      <p className="mt-4">
        <Link href="/" className="text-cobalt underline underline-offset-4">
          Về trang đầu
        </Link>
      </p>
    </ReadingPage>
  );
}
