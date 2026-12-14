import ChessGame from "../../components/chess/ChessGame";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined, fallback: string): string {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.trim() ? v.trim().slice(0, 24) : fallback;
}

export default async function GamePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <main className="min-h-screen">
      <ChessGame whiteName={first(params.white, "Oq o'yinchi")} blackName={first(params.black, "Qora o'yinchi")} />
    </main>
  );
}
