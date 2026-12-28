export const towns = {
  Kelaniya: ["Gampaha", 6.956, 79.922],
  Peliyagoda: ["Gampaha", 6.96, 79.904],
  Kiribathgoda: ["Gampaha", 6.978, 79.929],
  Wattala: ["Gampaha", 6.99, 79.89],
  Kadawatha: ["Gampaha", 7.001, 79.953],
  Gampaha: ["Gampaha", 7.09, 79.99],
  Negombo: ["Gampaha", 7.21, 79.84],
  Colombo: ["Colombo", 6.927, 79.861],
  Rajagiriya: ["Colombo", 6.91, 79.895],
  Nugegoda: ["Colombo", 6.87, 79.89],
  Kandy: ["Kandy", 7.29, 80.63],
  Galle: ["Galle", 6.03, 80.22],
  Jaffna: ["Jaffna", 9.66, 80.02],
  Matara: ["Matara", 5.95, 80.55],
  Kurunegala: ["Kurunegala", 7.48, 80.36],
};
export const categories = [
  "Fresh produce",
  "Home repairs",
  "Food & drinks",
  "Furniture",
  "Fashion",
  "Garden",
  "Electrical",
  "Crafts",
  "Electronics",
  "Vehicles",
  "Property",
  "Education",
  "Beauty",
  "Jobs",
  "Luxury",
  "Car Services",
  "Kids",
  "Health",
  "Sports",
  "Tickets",
  "Hobbies",
  "Lifestyle",
  "Business",
  "Toys",
  "Agriculture",
  "Accessories",
  "Other",
];
export const groups = {
  "Fresh produce": ["Vegetables", "Fruit", "Herbs"],
  "Home repairs": ["Plumbing", "Painting", "Carpentry"],
  "Food & drinks": ["Cakes", "Meals", "Drinks"],
  Furniture: ["Chairs", "Tables", "Beds"],
  Fashion: ["Women's", "Men's", "Clothing", "Tailoring", "Footwear"],
  Garden: ["Plants", "Tools", "Landscaping"],
  Electrical: ["Wiring", "Appliance repairs", "Lighting"],
  Crafts: ["Bags", "Pottery", "Decor"],
  Electronics: ["Photography", "Appliances", "Phones", "Computers", "Audio"],
  Vehicles: ["Cars", "Motorcycles", "Parts"],
  Property: ["Houses", "Apartments", "Land"],
  Education: ["Tutoring", "Books", "Courses"],
  Beauty: ["Hair care", "Makeup", "Skincare"],
  Jobs: [],
  Luxury: [],
  "Car Services": [],
  Kids: [],
  Health: [],
  Sports: [],
  Tickets: [],
  Hobbies: [],
  Lifestyle: [],
  Business: [],
  Toys: [],
  Agriculture: [],
  Accessories: [],
  Other: [],
};
export function matchesFilters(x, { min, max, method, sub }, town) {
  if (sub && x.subcategory !== sub) return false;
  if (
    (min || max) &&
    (!x.price ||
      (min && x.price < Number(min)) ||
      (max && x.price > Number(max)))
  )
    return false;
  if (method === "Pickup") return x.kind === "product" && x.pickup;
  if (method === "Delivery")
    return x.kind === "product" && x.delivery && x.areas.includes(town);
  if (method === "Request a quote") return x.kind === "service" && !x.price;
  return true;
}
export function distance([, a, b], [, c, d]) {
  const rad = Math.PI / 180;
  return (
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((a - c) * rad) / 2) ** 2 +
          Math.cos(a * rad) *
            Math.cos(c * rad) *
            Math.sin(((b - d) * rad) / 2) ** 2,
      ),
    )
  );
}
export function nearby(list, town, q = "", cat = "", kind = "", wide = false) {
  return list
    .filter(
      (x) =>
        !x.paused &&
        x.stock > 0 &&
        (!kind || kind === x.kind) &&
        (!cat || cat === x.category) &&
        [x.title, x.description, x.category, x.subcategory, x.name, x.town]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()) &&
        (wide || x.areas.includes(town) || (x.kind === "product" && x.pickup)),
    )
    .map((x) => ({
      ...x,
      km: towns[x.town] ? distance(towns[town], towns[x.town]) : Infinity,
    }))
    .sort((a, b) => a.km - b.km || b.reviews.length - a.reviews.length);
}
