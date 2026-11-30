import type { NewsItem } from "@science-innovation-tracker/shared";

type NewsFeedProps = {
  items: NewsItem[];
};

export function NewsFeed({ items }: NewsFeedProps) {
  if (items.length === 0) {
    return <p>No science stories found.</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <h2>
            <a href={item.articleUrl} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
          </h2>
          <p>Published {new Date(item.publishedAt).toLocaleString()}</p>
          <a href={item.discussionUrl} target="_blank" rel="noopener noreferrer">
            HN discussion
          </a>
        </li>
      ))}
    </ul>
  );
}
