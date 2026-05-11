import z from "zod"

export const ageRangeEnum = z.enum({
    infants: "Infants and toddlers",
    preschool: "Preschool kids",
    kids: "Kids",
    teens: "Teens",
    youngAdults: "Young adults",
    adults: "Adults (30+)",
    seniors: "Seniors",
    all: "All"
} as const)

const eventTypeValues = {
    indigenous: "Aboriginal and Torres Strait Islander",
    art: "Art",
    business: "Business",
    creative: "Creative",
    culture: "Culture",
    exhibitions: "Exhibitions",
    family: "Family events",
    featured: "Featured",
    festivals: "Festivals",
    fitness: "Fitness & well-being",
    food: "Food",
    free: "Free",
    green: "Green",
    markets: "Markets",
    music: "Music",
    performances: "Performing arts",
    tours: "Tours",
    workshops: "Workshops"
}

const costValidValues = {
    free: "Free",
    contact: "Contact",
    website: "Website",
    varies: "Varies"
}

export const eventSchema = z.object({
    subject: z.string(),
    description: z.string(),
    start_datetime: z.iso.datetime({ offset: true }),
    end_datetime: z.iso.datetime({ offset: true }),
    venue: z.string().nullish(), //
    address: z.string().nullish(), //
    image: z.httpUrl().nullish(), //
    bookings: z.boolean(),
    emailBooking: z.email().nullish(), //
    websiteBooking: z.httpUrl().nullish(), //
    ageRanges: z.array(ageRangeEnum).or(ageRangeEnum),
    eventType: z.array(z.enum(eventTypeValues)).nullish(), //
    cost: z.number().or(z.enum(costValidValues)),
    requirements: z.string().nullish(),
    meetingpoint: z.string().nullish(),
    status: z.enum({ booked: "Booked out", cancelled: "Cancelled" }).nullish(),
    geolocation: z.object({
        lon: z.number(),
        lat: z.number()
    }).nullish()
})

const trueBookingValues = ['yes', 'essential']
const falseBookingValues = ['no', '-']

export const jsonParser = z.array(z.preprocess((item: any): z.infer<typeof eventSchema> => {
    return {
        ...item,
        venue: item.venue || item.location,
        address: item.venueaddress,
        image: item.eventimage || item.image,
        bookings:
            trueBookingValues.some(match => item.bookingsrequired?.includes(match) ||
                item.bookings?.includes(match)) && true ||
            falseBookingValues.some(match => item.bookingsrequired?.includes(match) ||
                item.bookings?.includes(match)) && false,
        emailBooking: item.bookings?.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || null,
        websiteBooking: item.bookings?.match(/(?<![@\w\.-])(?!.*@)(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?/)?.[0] || null,
        ageRanges: item.age?.toLowerCase().includes("all") && "All" || item.agerange || "All",
        eventType: item.event_type || null,
        cost: (() => {
            const cost = item.cost;
            if (!cost) return "Free";
            const lower = cost.toLowerCase();
            if (lower.includes("free")) return "Free";
            if (lower.includes("website")) return "Website";
            const match = cost.match(/\d+/);
            if (match && cost.split("$").length <= 2) return Number(match[0]);
            return "Varies";
        })()
    }
}, eventSchema))