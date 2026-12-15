import assert from "node:assert/strict";
import fs from "node:fs";
import {MARKET_STOREFRONT_COPY,MARKET_COMPACT_COPY,ABOUT_STOREFRONT_SECTIONS} from "../lib/storefront-copy.ts";

function read(file) {
  return fs.readFileSync(file, "utf8");
}

const home = read("app/(public)/page.tsx");
const publicFrame = read("components/PublicAppFrame.tsx");
const discovery = read("components/DiscoveryWorkspace.tsx");
const about = read("app/(public)/about/page.tsx") + read("components/AboutAudience.tsx");
const signup = read("app/(public)/request/page.tsx");
const signupForm = read("components/SignupForm.tsx");
const login = read("app/(public)/login/page.tsx");
const metadata = read("app/layout.tsx");
const support = read("app/dashboard/support/page.tsx");
const businessPage = read("components/showroom/ShowroomApp.tsx");
const privacy = read("app/(public)/privacy/page.tsx");
const terms = read("app/(public)/terms/page.tsx");
assert.doesNotMatch(privacy + terms, /page project|private project|design is imported/i);
assert.match(privacy, /account email and phone remain private/);
assert.match(privacy, /staff authorized by an administrator can manage business pages/);
assert.match(privacy, /Staff cannot change an owner's private sign-in email/);
assert.match(privacy, /stores your name, phone number, message and selected products privately/);
assert.match(privacy, /that business and its authorized managers to follow up/);
assert.match(privacy, /This is not live chat/);
assert.match(privacy, /external contact option instead, the message is sent through that service/);
assert.match(privacy, /contact business support or report a listing/);
assert.match(privacy, /retired its former transport conversations and shipment records/);
assert.doesNotMatch(privacy, /does not create a provider account/);
assert.match(terms, /send an inquiry for the business to follow up/);
assert.match(terms, /Business inquiries are not live chat/);
assert.match(terms, /Business owners can add products, prepare and publish their page/);
assert.match(terms, /Platform staff authorized by an administrator may help manage business pages/);
assert.match(terms, /Confirm product details, availability, prices, payment, delivery and returns directly with the business/);
assert.match(terms, /business support through the owner workspace/);
assert.doesNotMatch(terms, /Use transport chat|connect you with independent logistics providers/);
assert.doesNotMatch(privacy + terms, /grant or revoke staff assistance|owner saves update the live page without staff approval|product inquiries, and support conversations|Transport and delivery assistance/i);
const storefrontCopy = read("lib/storefront-copy.ts");
const publicNarrative = [storefrontCopy, home, publicFrame, discovery, about, signup, signupForm, login, metadata, support, businessPage].join("\n");
const activeApplicationFiles = ["app", "components"]
  .flatMap((directory) => fs.readdirSync(directory, { recursive: true })
    .filter((file) => typeof file === "string" && /\.(?:tsx?|css)$/.test(file))
    .map((file) => `${directory}/${file}`));
const retiredEventTerms = [["ba", "zaar"].join(""), ["ex", "po"].join("")].join("|");
const retiredProductLanguage = new RegExp(`\\b(?:${retiredEventTerms})\\b`, "i");
const retiredIdentifierPrefix = new RegExp(`(?:${retiredEventTerms})(?:Day|[-_][a-z])`, "i");
const retiredGeneratedUrl = new RegExp(`(?:href|action)=?[^\\n]*(?:/(?:${retiredEventTerms})|ref=${["ex", "po"].join("")}|${["ex", "po", "Day"].join("")})`, "i");

for (const file of activeApplicationFiles) {
  // BE-053 names the notification processor, not the retired Expo product.
  const source = file === 'app/(public)/privacy/page.tsx'
    ? read(file).replaceAll('Expo and Firebase Cloud Messaging', 'notification providers') : read(file);
  assert.doesNotMatch(source, retiredProductLanguage, `${file} contains retired product language`);
}
for (const file of ["components/DiscoveryWorkspace.tsx", "lib/discovery.ts", "lib/featured-program.ts", "app/discovery.css"]) {
  assert.doesNotMatch(read(file), retiredIdentifierPrefix, `${file} contains a retired active identifier`);
}
assert.doesNotMatch(discovery, retiredGeneratedUrl);

assert.match(home, /t\(MARKET_STOREFRONT_COPY.title\)/);
assert.match(home, /t\(MARKET_STOREFRONT_COPY.description\)/);
assert.match(MARKET_STOREFRONT_COPY.title, /digital showrooms from Africa’s producers/i);
assert.match(MARKET_STOREFRONT_COPY.description, /how producers work[\s\S]*listed prices, availability and how much they can supply/);
assert.match(home, /href="\/login">\{t\(SHOWROOM_PRODUCER_ACTION\)\}/, 'The web homepage gives producers a showroom setup path');
// Keep the supplier-focused hero readable while welcoming individual and business buyers.
const heroWords=MARKET_STOREFRONT_COPY.description.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[];
assert.ok(heroWords.length<=30, 'The landing introduction stays short enough to preserve discovery room');
assert.ok(MARKET_STOREFRONT_COPY.title.split(/\s+/).length<=10, 'Keep the production headline concise');
assert.doesNotMatch(publicNarrative, /See how close the businesses selling products|See what’s in store, near and far|See the collection\. Skip the scrolling\.|collections behind the social media posts/);
assert.match(home, /<DiscoveryWorkspace[\s\S]*discovery=\{discovery\}[\s\S]*hideIntro/);
assert.match(read("components/MarketSearchControls.tsx"), /Search businesses/);
assert.match(read("components/MarketSearchControls.tsx"), /Search products/);
assert.match(discovery, /Open page/);
// FE-030/S54: the list contains offerings; businesses remain map results.
assert.match(discovery, /className="discovery-results-heading">\{t\("Products"\)\}/);
assert.match(discovery, /useIndependentSearch\('businesses',businessSearch,discovery,initialBusiness,!panelOpen,!invalidFilters,hideExamples,matchingExampleSnapshot\)/, "The shared active toolbar retains an independent business search controller and honors example visibility");
assert.match(discovery, /marketSearchParams\('products',productSearch\)/, "The shared active toolbar retains a separate product feed/query");
assert.doesNotMatch(publicNarrative, /water bottling|bottled water|diaper (?:company|factory|manufacturer)/i);

assert.match(about, /ABOUT_STOREFRONT_SECTIONS/);
const nativeAbout=read('apps/mobile/app/(tabs)/about.tsx');
const footer=read('lib/public-site-footer.ts');
assert.match(footer,/Jigjiga, Somali Region, Ethiopia/);
assert.match(footer,/MarketVision Technology/);
assert.match(read('components/PublicAppFrame.tsx'),/showPublicSiteFooter[\s\S]*PublicSiteFooter/);
assert.match(nativeAbout,/PublicSiteFooter/);
for(const surface of [about,nativeAbout]){
  assert.doesNotMatch(surface,/©\s*\{new Date\(\)\.getFullYear\(\)\}\s*AfricMade/,'The holding company owns the footer copyright');
}
assert.match(storefrontCopy, /For buyers/);
assert.match(storefrontCopy, /For producers/);
const [customerCopy, businessCopy] = ABOUT_STOREFRONT_SECTIONS;
assert.equal(customerCopy.id,'customers','About starts with the buyer’s showroom journey');
assert.equal(businessCopy.id,'businesses');
assert.match(customerCopy.description,/browse without an account/);
assert.match(customerCopy.benefits[1].description,/production capacity where the producer has shared them/);
assert.match(customerCopy.benefits[2].description,/price, quantity or delivery for one product or several items from their showroom/);
assert.match(businessCopy.benefits[2].description,/AfricMade inbox[\s\S]*buyer’s contact details/);
assert.match(businessCopy.description,/farm, workshop, factory or shop/);
assert.doesNotMatch(footer,/transport-partners/);
for (const file of ['app/(public)/login/page.tsx','apps/mobile/app/(tabs)/account.tsx']) {
  assert.match(read(file),/Sign in to your showroom/);
  assert.match(read(file),/For producers and business owners managing their digital showroom\./);
  assert.match(read(file),/Buyers can explore showrooms without signing in\./);
  assert.doesNotMatch(read(file),/Your business\. Your digital showroom\.|Create a showroom for your business story|New business\? Enter your email/);
  assert.doesNotMatch(read(file),/Give your social media customers an organized store/);
}
assert.doesNotMatch(storefrontCopy,/automatically import|guaranteed stock|checkout|TikTok Shop|products (?:and|&) services|provide a service/i);
assert.ok(!MARKET_STOREFRONT_COPY.description.includes('name and phone'),'Form instructions belong to the inquiry task, not the hero');
const nativeMarket=read('apps/mobile/app/(tabs)/index.tsx');
assert.match(nativeMarket, /testID="market-introduction"/);
assert.match(nativeMarket, /t\(MARKET_COMPACT_COPY.title\)/);
assert.doesNotMatch(nativeMarket, /t\(MARKET_STOREFRONT_COPY.description\)/, 'Phone discovery gives its map the space previously occupied by marketing copy');
assert.equal(MARKET_COMPACT_COPY.title, MARKET_STOREFRONT_COPY.title);
assert.match(home, /t\(MARKET_COMPACT_COPY.title\)/, 'Phone web and native share the same compact meaning');
assert.doesNotMatch(nativeMarket, /setIntro|name="info"/, 'Native Market copy stays inline without a redundant sheet');
assert.match(read('apps/mobile/app/(tabs)/about.tsx'), /ABOUT_STOREFRONT_SECTIONS/);
assert.doesNotMatch(about, /transport arrangements|report a concern|commercial terms|specifications, quantities/i, "About remains a vision story instead of a support or transaction policy");

assert.match(signup, /Set up your business/);
assert.match(signup, /name, category, and contact number/);
assert.match(signup, /<h2>\{t\("Business details"\)\}<\/h2>/);
assert.doesNotMatch(signup, /Next, add your business details|Introduce your business/, "FE-038 uses one form heading without a repeated introduction");
assert.match(signupForm, />\{t\("Category"\)\}</);
assert.match(signupForm, /Finish setup/);
assert.doesNotMatch(signupForm, /requestText/);
assert.match(login, /Continue with email/);
assert.doesNotMatch(login, /Continue with Google|Use your Google account/);
assert.match(login, /Use your email to start setting up your digital showroom\./);
assert.match(metadata, /t\(MARKET_STOREFRONT_COPY.title\)/);
assert.match(metadata, /t\(MARKET_STOREFRONT_COPY.description\)/);
assert.doesNotMatch([publicFrame, home, discovery, support].join('\n'), /<PublicSupportChat|<TransportIntake|Talk to a live transport agent|Need Transport\?/);
const directory=read('app/(public)/showrooms/page.tsx');
assert.match(directory,/Business showrooms will appear here as they are published\./);
assert.match(directory,/Explore example showrooms/);
assert.match(directory,/href="\/\?view=map"/);
assert.doesNotMatch(directory,/Explore example showrooms in the Market/);
assert.doesNotMatch(discovery,/Example product|Example page/);
assert.doesNotMatch(read('components/FeaturedShowroomsWorkspace.tsx'),/Example page/);
assert.doesNotMatch(read('apps/mobile/app/(tabs)/featured.tsx'),/Example page/);
assert.match(read('components/showroom/ShowroomApp.tsx'),/['"]Example['"]/);
assert.match(read('components/showroom/BusinessProfile.tsx'),/['"]Example['"]/);
assert.match(read('apps/mobile/src/ShowroomContent.tsx'),/<ExampleBadge/);
assert.doesNotMatch(read('components/showroom/ProductPage.tsx'),/Example product/);
assert.doesNotMatch(read('apps/mobile/src/YouTubeVideo.tsx'),/Illustrative video/);
assert.doesNotMatch(read('scripts/setup.ts'),/Custom inquiry|Standard/,'Demo setup does not seed generic database-like product choices');
// FE-041 replaces the repeated page footer with a direct link per selected product.
assert.match(businessPage, /buildInquiryMessage/);
const inquiryMessage = read("lib/product-inquiry.ts");
assert.match(inquiryMessage, /I'm interested in:/);
assert.match(inquiryMessage, /Are these available\?/);
assert.match(inquiryMessage, /productHref\(business.handle, item.id\)/);
assert.doesNotMatch(businessPage, /Showroom reference|online showroom/i);
const demoBoothFiles = fs.readdirSync("public/landing/showroom-booths").filter((name) => name.endsWith(".svg"));
assert.equal(demoBoothFiles.length, 58, 'all generated demo booths remain present');
for (const file of demoBoothFiles) {
  const asset = read(`public/landing/showroom-booths/${file}`);
  assert.match(asset, /font-size="40"[^>]*>AfricMade<\/text>/, `${file} shows a card-readable AfricMade facade label`);
  assert.doesNotMatch(asset, /SUQPAGE/i, `${file} does not display the previous platform name`);
}
const boothGenerator = read('scripts/materialize-demo-client-portfolio.ts');
assert.match(boothGenerator, />AfricMade<\/text>/, 'demo regeneration emits the current facade label');
assert.doesNotMatch(boothGenerator, />SUQPAGE(?: PAGE)?<\/text>/, 'demo regeneration cannot restore the old facade label');

for (const weakPhrase of [
  /for the way you need to buy/i,
  /choose the right path/i,
  /according to your need/i,
  /find the people and businesses that make/i,
  /for workshops, producers, and manufacturers/i,
  /tell us whether you take custom orders/i,
  /Ethiopia launch · East African market/i,
  /being connected for launch/i,
]) {
  assert.doesNotMatch(publicNarrative, weakPhrase, `Public narrative contains weak or superseded copy: ${weakPhrase}`);
}

for (const overclaim of [
  /guaranteed sales/i,
  /every business pays taxes/i,
  /verified jobs/i,
  /certified by (?:AfricMade|Suqpage)/i,
  /shop now/i,
  /guaranteed (?:lower|better) prices/i,
  /guaranteed logistics savings/i,
]) {
  assert.doesNotMatch(publicNarrative, overclaim, `Public narrative contains prohibited overclaim: ${overclaim}`);
}

console.log("FE-070 AfricMade showroom narrative and all 58 illustrative demo booth labels passed.");
