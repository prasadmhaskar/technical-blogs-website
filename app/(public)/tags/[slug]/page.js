import { Taxonomy, taxonomyMetadata } from "@/components/blog/Taxonomy";
export const generateMetadata = (props) => taxonomyMetadata("tag", props);
export default function TagPage(props) {
  return <Taxonomy kind="tag" {...props} />;
}
