export default function RatingStars({ rating = 0, numReviews }) {
  const rounded = Math.round(rating);
  const fullStars = '★'.repeat(Math.max(0, Math.min(5, rounded)));
  const emptyStars = '☆'.repeat(Math.max(0, 5 - rounded));

  return (
    <span className="rating-row" aria-label={`Rated ${rating} out of 5`}>
      <span className="stars">
        {fullStars}
        {emptyStars}
      </span>
      <span>{rating ? rating.toFixed(1) : 'New'}</span>
      {typeof numReviews === 'number' && <span>({numReviews})</span>}
    </span>
  );
}
