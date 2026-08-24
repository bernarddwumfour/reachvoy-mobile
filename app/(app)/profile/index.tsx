import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Header } from "@/components/Header";
import { Card } from "@/components/Card";
import { Text } from "@/components/Text";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useBrandProfile, useSaveBrandProfile } from "@/api/queries";
import { useAuth } from "@/providers/AuthProvider";
const voices = [
  "Warm and conversational",
  "Bold and energetic",
  "Clear and educational",
  "Premium and refined",
];
const split = (v: string) =>
  v
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export default function Profile() {
  const auth = useAuth();
  const query = useBrandProfile();
  const save = useSaveBrandProfile();
  const [brandName, setBrand] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [targetAudience, setAudience] = useState("");
  const [voice, setVoice] = useState(voices[0]);
  const [pillars, setPillars] = useState("");
  const [ctas, setCtas] = useState("");
  useEffect(() => {
    if (query.data) {
      setBrand(query.data.brandName);
      setIndustry(query.data.industry);
      setDescription(query.data.description);
      setAudience(query.data.targetAudience);
      setVoice(query.data.voice);
      setPillars(query.data.contentPillars.join(", "));
      setCtas(query.data.preferredCtas.join(", "));
    }
  }, [query.data]);
  const submit = () =>
    save.mutate({
      brandName,
      industry,
      description,
      targetAudience,
      voice,
      contentPillars: split(pillars),
      preferredCtas: split(ctas),
      prohibitedTerms: [],
      websiteUrl: query.data?.websiteUrl || "",
    });
  return (
    <Screen
      showBackButton
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <Header
        title="Profile & Brand Brain"
        subtitle="Teach the planner how your brand should sound and what it should talk about."
      />
      <Card className="mb-5">
        <Text variant="label">{auth.user?.displayName}</Text>
        <Text variant="subtitle" className="mt-1 text-sm">
          {auth.user?.email}
        </Text>
      </Card>
      <View className="gap-4">
        <Input label="Brand name" value={brandName} onChangeText={setBrand} />
        <Input
          label="Industry"
          value={industry}
          onChangeText={setIndustry}
          placeholder="Creator economy"
        />
        <Input
          label="Brand description"
          value={description}
          onChangeText={setDescription}
          multiline
          className="min-h-24 py-3"
        />
        <Input
          label="Target audience"
          value={targetAudience}
          onChangeText={setAudience}
          multiline
          className="min-h-20 py-3"
        />
        <Text variant="label">Brand voice</Text>
        <View className="flex-row flex-wrap gap-2">
          {voices.map((item) => (
            <Pressable
              key={item}
              onPress={() => setVoice(item)}
              className={`rounded-full border px-3 py-2 ${voice === item ? "border-primary bg-primary/10" : "border-line dark:border-line-dark"}`}
            >
              <Text
                variant="micro"
                className={voice === item ? "text-primary" : ""}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input
          label="Content pillars"
          value={pillars}
          onChangeText={setPillars}
          placeholder="Education, behind the scenes, proof"
        />
        <Input
          label="Preferred calls to action"
          value={ctas}
          onChangeText={setCtas}
          placeholder="Save this, Join the list, Send a DM"
        />
        {save.isSuccess ? (
          <Text variant="label" className="text-primary  pt-1">
            Brand Brain saved.
          </Text>
        ) : null}
        <Button
          label="Save Brand Brain"
          loading={save.isPending}
          disabled={
            !brandName.trim() ||
            !industry.trim() ||
            !description.trim() ||
            !targetAudience.trim() ||
            !voice.trim()
          }
          onPress={submit}
        />
      </View>
    </Screen>
  );
}
