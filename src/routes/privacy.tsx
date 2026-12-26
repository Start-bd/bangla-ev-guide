import { createFileRoute, Link } from "@tanstack/react-router";
import { localeLinks, ogMeta, breadcrumbLd } from "@/lib/seo";
import privacyHero from "@/assets/pages/privacy-hero.jpg?w=1600&format=webp";

export const Route = createFileRoute("/privacy")({
  head: () => {
    const t = "Privacy Policy — BanglaEV";
    const d =
      "BanglaEV কীভাবে আপনার তথ্য সংগ্রহ ও ব্যবহার করে — লিড ফর্ম, কুকি ও তৃতীয় পক্ষের সেবা সম্পর্কে বিস্তারিত।";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        ...ogMeta({ title: t, description: d, path: "/privacy" }),
      ],
      links: localeLinks("/privacy"),
      scripts: [
        breadcrumbLd([
          { name: "হোম", path: "/" },
          { name: "প্রাইভেসি পলিসি", path: "/privacy" },
        ]),
      ],
    };
  },
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <article className="container-page max-w-3xl py-16 prose-bn">
      <img
        src={privacyHero}
        alt="প্রাইভেসি ও ডেটা সুরক্ষা"
        width={1600}
        height={600}
        loading="lazy"
        decoding="async"
        className="mb-8 w-full rounded-2xl object-cover shadow-sm"
      />
      <h1 className="text-4xl font-extrabold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">সর্বশেষ আপডেট: জুলাই ২০২৬</p>

      <h2 className="mt-8 text-2xl font-bold">তথ্য সংগ্রহ</h2>
      <p className="mt-3">
        BanglaEV একটি তথ্যভিত্তিক ওয়েবসাইট। আপনি যখন যোগাযোগ ফর্ম বা টেস্ট-ড্রাইভ রিকোয়েস্ট জমা
        দেন, তখন আমরা শুধু নাম, ইমেইল, ঐচ্ছিক ফোন নম্বর এবং আপনার বার্তা সংরক্ষণ করি। এই তথ্য
        শুধুমাত্র আপনার অনুরোধের জবাব দেওয়ার জন্য ব্যবহৃত হয়।
      </p>

      <h2 className="mt-8 text-2xl font-bold">তৃতীয় পক্ষের সেবা</h2>
      <p className="mt-3">
        সাইট ট্রাফিক বিশ্লেষণের জন্য আমরা মানসম্মত অ্যানালিটিক্স ব্যবহার করি (যেমন Google
        Analytics)। হোস্টিং সরবরাহ করে Lovable। কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য বিক্রি
        করা হয় না।
      </p>

      <h2 className="mt-8 text-2xl font-bold">কুকি</h2>
      <p className="mt-3">
        ব্রাউজিং অভিজ্ঞতা উন্নত করার জন্য অপরিহার্য কুকি ব্যবহৃত হয়। সাইট ব্যবহারের পরিসংখ্যানের
        জন্য Google Analytics কুকি শুধুমাত্র আপনার সম্মতি দেওয়ার পরেই চালু হয়। ফুটারের “Cookie
        settings” থেকে যেকোনো সময় আপনার পছন্দ পরিবর্তন করতে পারেন, অথবা ব্রাউজার সেটিংস থেকে কুকি
        নিষ্ক্রিয় করতে পারেন।
      </p>

      <h2 className="mt-8 text-2xl font-bold">যোগাযোগ</h2>
      <p className="mt-3">
        তথ্য মুছে ফেলার অনুরোধ বা প্রশ্নের জন্য{" "}
        <Link to="/about" className="text-primary font-semibold">
          যোগাযোগ ফর্ম
        </Link>{" "}
        ব্যবহার করুন।
      </p>
    </article>
  );
}
