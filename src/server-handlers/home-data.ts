import { listArticles } from "@/domains/article/list-articles";
import { buildOverviewFeedIndex } from "@/domains/feed/overview-feed";
import { serializeOverviewFeedItems } from "@/domains/feed/overview-feed-serialization";
import {
  getProfile,
  getProfilePlainTextDescription,
} from "@/domains/profile/get-profile";
import type { ProfileContent } from "@/domains/profile/types";
import { listProjects } from "@/domains/projects/list-projects";
import { buildSeo } from "@/domains/seo/build-seo";
import {
  buildCollectionPageStructuredData,
  buildPersonStructuredData,
  buildWebsiteStructuredData,
} from "@/domains/seo/build-structured-data";
import { SITE_NAME } from "@/domains/seo/site";
import { listStoredXSocialPosts } from "@/domains/social/x-sync";
import { listThoughts } from "@/domains/thoughts/list-thoughts";
import {
  createPublicProviderCache,
  withCachedArticleSource,
  withCachedThoughtProvider,
} from "@/integrations/kv/provider-wrappers";
import { createKvXSocialPostStore } from "@/integrations/kv/x-social-post-store";
import { createBlogArticleSource } from "@/integrations/notion/articles";
import { getWorkerEnv } from "@/lib/cloudflare-env";

const FALLBACK_HOME_DESCRIPTION =
  "A personal site overview with writing, projects, and public notes from sorcererxw.";

export function getHomeSeoDescription(profile: ProfileContent) {
  const description = getProfilePlainTextDescription(profile);

  return description || FALLBACK_HOME_DESCRIPTION;
}

export function buildHomePageSeo({
  feedStructuredDataItems,
  profile,
}: {
  feedStructuredDataItems: Array<{ name: string; url: string }>;
  profile: ProfileContent;
}) {
  const seoDescription = getHomeSeoDescription(profile);

  return buildSeo({
    description: seoDescription,
    kind: "home",
    pathname: "/",
    structuredData: [
      buildWebsiteStructuredData(seoDescription),
      buildPersonStructuredData(seoDescription),
      ...buildCollectionPageStructuredData({
        description: seoDescription,
        items: feedStructuredDataItems,
        pathname: "/",
        title: "Personal Site overview feed",
      }),
    ],
    title: SITE_NAME,
  });
}

export async function loadHomePageData() {
  const providerCache = await createPublicProviderCache();
  const env = await getWorkerEnv();
  const articleSource = withCachedArticleSource(
    createBlogArticleSource(),
    providerCache,
  );
  const thoughtProvider = withCachedThoughtProvider(
    listThoughts,
    providerCache,
  );
  const xPostsPromise = env.BLOG_CACHE
    ? listStoredXSocialPosts(createKvXSocialPostStore(env.BLOG_CACHE))
    : Promise.resolve([]);
  const profile = getProfile();
  const projects = listProjects();

  const [articles, thoughts, xPosts] = await Promise.all([
    listArticles({ source: articleSource }),
    thoughtProvider(),
    xPostsPromise,
  ]);

  const overviewFeedItems = buildOverviewFeedIndex({
    articles,
    projects,
    thoughts,
    xPosts,
  });

  const feedStructuredDataItems = overviewFeedItems
    .flatMap((item) => {
      if (item.destination.kind === "none") {
        return [];
      }

      const name =
        item.title || item.summary.replace(/\s+/g, " ").trim().slice(0, 90);

      if (!name) {
        return [];
      }

      return [
        {
          name,
          url: item.destination.href,
        },
      ];
    })
    .slice(0, 50);

  const seo = buildHomePageSeo({
    feedStructuredDataItems,
    profile,
  });

  return {
    feedItems: serializeOverviewFeedItems(overviewFeedItems),
    profile,
    seo,
  };
}
