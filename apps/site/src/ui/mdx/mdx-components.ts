import { createElement, type ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";
import type { ComponentEntry } from "@/lib/types";
import { Avatar } from "@/ui/base/avatar";
import { Badge } from "@/ui/base/badge";
import { BulletList, BulletListItem } from "@/ui/base/bullet-list";
import { Button } from "@/ui/base/button";
import { Checkbox } from "@/ui/base/checkbox";
import { Chip } from "@/ui/base/chip";
import { ExternalLink } from "@/ui/base/external-link";
import { IconBadge } from "@/ui/base/icon-badge";
import { IconButton } from "@/ui/base/icon-button";
import { Image } from "@/ui/base/image";
import { Input } from "@/ui/base/input";
import { Label } from "@/ui/base/label";
import { Link } from "@/ui/base/link";
import { NativeSelect } from "@/ui/base/native-select";
import { ProgressBar } from "@/ui/base/progress-bar";
import { Radio, RadioGroup } from "@/ui/base/radio";
import { Separator } from "@/ui/base/separator";
import { Skeleton } from "@/ui/base/skeleton";
import { Spinner } from "@/ui/base/spinner";
import { Switch } from "@/ui/base/switch";
import { Tag } from "@/ui/base/tag";
import { Textarea } from "@/ui/base/textarea";
import { Accordion, AccordionItem } from "@/ui/components/accordion";
import { Alert } from "@/ui/components/alert";
import { AvatarGroup } from "@/ui/components/avatar-group";
import { Breadcrumbs } from "@/ui/components/breadcrumbs";
import { EmptyState } from "@/ui/components/empty-state";
import { Field } from "@/ui/components/field";
import { PasswordInput } from "@/ui/components/password-input";
import { SearchInput } from "@/ui/components/search-input";
import { SegmentedControl } from "@/ui/components/segmented-control";
import { Select } from "@/ui/components/select";
import { Tooltip } from "@/ui/components/tooltip";
import { UsageMeter } from "@/ui/components/usage-meter";
import { Anchor } from "./Anchor";
import { Callout } from "./Callout";
import { Card, Cards } from "./Cards";
import { CodeBlock } from "./CodeBlock";
import { Heading } from "./Heading";
import { bindPreview, Preview } from "./Preview";
import { Step, Steps } from "./Steps";
import { Tab, Tabs } from "./Tabs";
import {
  DocsTable,
  DocsTableBody,
  DocsTableCell,
  DocsTableHead,
  DocsTableHeader,
} from "@/ui/base/docs";

/* Markdown's own elements, drawn as the design draws them. Lists, blockquotes and inline code
   need no component: the prose styles and globals.css draw them. */
const ELEMENTS: MDXComponents = {
  a: Anchor,
  pre: CodeBlock,
  h2: (props: ComponentProps<"h2">) =>
    createElement(Heading, { as: "h2", ...props }),
  h3: (props: ComponentProps<"h3">) =>
    createElement(Heading, { as: "h3", ...props }),
  h4: (props: ComponentProps<"h4">) =>
    createElement(Heading, { as: "h4", ...props }),
  table: DocsTable,
  thead: DocsTableHead,
  tbody: DocsTableBody,
  th: DocsTableHeader,
  td: DocsTableCell,
  hr: () => createElement(Separator, { className: "my-8" }),
  img: ({ src, alt, width, height, title }: ComponentProps<"img">) =>
    createElement(Image, {
      src: typeof src === "string" ? src : "",
      alt: alt ?? "",
      width,
      height,
      title,
    }),
};

/* The site's MDX components, then every Adire component a page can show without an import.
   `Card` and `Tabs` are the docs' own; Adire's Card and Tabs are what they're built on. */
const CUSTOM: MDXComponents = {
  Callout,
  Card,
  Cards,
  Preview,
  Step,
  Steps,
  Tab,
  Tabs,
  Accordion,
  AccordionItem,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumbs,
  BulletList,
  BulletListItem,
  Button,
  Checkbox,
  Chip,
  EmptyState,
  ExternalLink,
  Field,
  IconBadge,
  IconButton,
  Image,
  Input,
  Label,
  Link,
  NativeSelect,
  PasswordInput,
  ProgressBar,
  Radio,
  RadioGroup,
  SearchInput,
  SegmentedControl,
  Select,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  Tag,
  Textarea,
  Tooltip,
  UsageMeter,
};

/** Every MDX page's components, with a page's own entries over them, as Fumadocs passes them. */
export function getMDXComponents(overrides?: MDXComponents): MDXComponents {
  return { ...ELEMENTS, ...CUSTOM, ...overrides };
}

/** The entries a component page adds: `<Preview story="…" />` shows that component's stories. */
export function getComponentMDXComponents(
  component: ComponentEntry,
): MDXComponents {
  return { Preview: bindPreview(component) };
}
