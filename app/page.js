import HomeClient from "@/components/HomeClient";

export default async function Page() {
  const res = await fetch("https://us-central1-power-survay-e8241.cloudfunctions.net/manageGoSurvey?publish_code=2d8bf74d-4a3c-4ff1-a055-0532e03c82b3", { cache: "no-store" });
  const data = await res.json();
  return <HomeClient survey={data.survey} steps={data.steps} />;
}