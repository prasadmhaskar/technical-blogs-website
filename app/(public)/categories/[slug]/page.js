import { Taxonomy, taxonomyMetadata } from "@/components/blog/Taxonomy";
export const generateMetadata = (props) => taxonomyMetadata("category", props);
export default function CategoryPage(props) {
  return <Taxonomy kind="category" {...props} />;
}
