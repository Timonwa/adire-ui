import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { Input } from "@/ui/base/input";
import { Switch } from "@/ui/base/switch";
import { Alert } from "@/ui/components/alert";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/components/card";
import { Tabs } from "@/ui/components/tabs";
import { ThemeModeToggle } from "@/ui/components/theme-mode-toggle";

/* Build step 1's proof that the site renders Adire from source in its own theme;
   the shell replaces this page in step 2. */
export default function Home() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-6">
          <span className="font-semibold text-heading">Adire UI</span>
          <ThemeModeToggle variant="button" modes={["light", "dark"]} />
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-12">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-4xl font-bold text-heading">
            The dyers&apos; market
          </h1>
          <p className="text-lg text-muted">
            Adire&apos;s components, rendered from the registry&apos;s source in
            the site&apos;s own theme.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge tone="primary" dot>
            New pattern
          </Badge>
          <Badge tone="success" dot>
            In stock
          </Badge>
          <Badge tone="warning" dot>
            Few left
          </Badge>
          <Badge tone="danger" dot>
            Sold out
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle headingLevel={2}>Order a cloth</CardTitle>
            <CardDescription>
              Each cloth is dyed by hand, so no two match.
            </CardDescription>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <Input label="Pattern" defaultValue="Olokun" />
            <Input
              label="Length in yards"
              type="number"
              defaultValue={2}
              description="Most cloths are two yards."
            />
            <Switch label="Gift wrap" />
          </CardBody>
          <CardFooter className="flex flex-wrap gap-2">
            <Button>Place order</Button>
            <Button variant="outline">Save for later</Button>
            <Button variant="ghost">Cancel</Button>
          </CardFooter>
        </Card>

        <Alert tone="info" title="Market day">
          The stalls open at dawn on Saturdays.
        </Alert>

        <Tabs
          label="Ways to make a pattern"
          items={[
            {
              value: "eleko",
              label: "Eleko",
              content: <p>Starch is painted on the cloth before it is dyed.</p>,
            },
            {
              value: "oniko",
              label: "Oniko",
              content: <p>The cloth is tied around seeds or stones.</p>,
            },
            {
              value: "alabere",
              label: "Alabere",
              content: <p>Raffia is stitched through the cloth.</p>,
            },
          ]}
        />
      </main>
    </>
  );
}
