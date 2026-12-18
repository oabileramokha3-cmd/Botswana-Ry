import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { CustomerReview, SiteSettings } from '../types';
import { submitCustomerReview } from '../services/api';
import { resolveSiteSettings } from '../utils/siteDefaults';

interface TestimonialsProps {
  reviews: CustomerReview[];
  siteSettings?: SiteSettings;
  onReviewAdded: (review: CustomerReview) => void;
  onSuccessToast?: (msg: string) => void;
}

export const Testimonials: React.FC<TestimonialsProps> = ({
  reviews,
  siteSettings,
  onReviewAdded,
  onSuccessToast,
}) => {
  const settings = resolveSiteSettings(siteSettings);
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('');
  const [equipmentPurchased, setEquipmentPurchased] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedNotice(false);
    setSubmitting(true);
    try {
      const { review } = await submitCustomerReview({
        author,
        location,
        equipmentPurchased,
        rating,
        text,
      });
      onReviewAdded(review);
      setAuthor('');
      setLocation('');
      setEquipmentPurchased('');
      setRating(5);
      setText('');
      setSubmittedNotice(true);
      onSuccessToast?.('Thank you! Your customer review has been published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="scroll-mt-28 py-16 sm:py-20 bg-[#0c0d12] border-t border-[#1e222e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{settings.reviewsBadge}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            {settings.reviewsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            {settings.reviewsSubtitle}
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Submitted Reviews Area (Starts Blank) */}
          <div className="lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="bg-[#12141c] border border-dashed border-[#2a3042] rounded-2xl p-10 text-center space-y-3">
                <MessageSquarePlus className="w-10 h-10 text-gray-500 mx-auto" />
                <h3 className="text-base font-bold text-white">No Customer Reviews Yet</h3>
                <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                  Verified customer reviews will appear here as farmers submit them. Use the form on this page to write the first review.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#12141c] border border-[#242938] rounded-2xl p-6 flex flex-col justify-between shadow-xl"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-1 text-amber-400">
                          {Array.from({ length: Math.min(5, Math.max(1, rev.rating)) }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="text-[11px] text-gray-500 tabular-nums">
                          {new Date(rev.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                        &ldquo;{rev.text}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#1e222e] space-y-1">
                      <div className="font-bold text-white text-sm">{rev.author}</div>
                      <div className="flex items-center gap-1 text-[11px] text-gray-400">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span>{rev.location}</span>
                      </div>
                      {rev.equipmentPurchased && (
                        <div className="text-[11px] text-red-400 font-semibold pt-0.5">
                          Equipment: {rev.equipmentPurchased}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a New Review Form */}
          <div className="lg:col-span-5 bg-[#12141c] border border-[#242938] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="border-b border-[#1f2432] pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageSquarePlus className="w-4 h-4 text-red-400" />
                <span>Write a Customer Review</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Your review will appear live on our website immediately.
              </p>
            </div>

            {submittedNotice && (
              <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-700/70 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Thank you! Your review has been published.</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-300 mb-1">
                  Your Name / Farm Name *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Kgomotso M. / Kgatleng Farm"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">
                  Village / Town / District *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mmamashia, Kang, Francistown, Palapye, Oodi"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">
                  Equipment / Parts Purchased (Optional)
                </label>
                <input
                  type="text"
                  value={equipmentPurchased}
                  onChange={(e) => setEquipmentPurchased(e.target.value)}
                  placeholder="e.g. TB754 4WD Tractor or Disc Plough"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">
                  Rating *
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      aria-label={`Rate ${starVal} star${starVal > 1 ? 's' : ''}`}
                      className="p-1.5 rounded-lg bg-[#171a25] border border-[#2a3042] hover:border-amber-500 cursor-pointer transition-colors"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          starVal <= rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-gray-400 font-semibold tabular-nums">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-300 mb-1">
                  Your Review *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Tell other Botswana farmers about your experience with our machinery, team, or delivery..."
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Publishing Review...' : 'Submit Customer Review'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
