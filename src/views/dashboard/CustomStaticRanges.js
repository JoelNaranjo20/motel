import {
    createStaticRanges
  } from "react-date-range";
  import {
    addDays,
    endOfDay,
    startOfDay,
    startOfMonth,
    endOfMonth,
    addMonths,
  } from "date-fns";

export default createStaticRanges([
    {
      label: "Hoy",
      range: () => {
        const start = startOfDay(new Date())
        const end = endOfDay(new Date())
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
    {
      label: "Ayer",
      range: () => {
        const start = startOfDay(addDays(new Date(), -1))
        const end = endOfDay(addDays(new Date(), -1))
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
    {
      label: "Últimos 7 días",
      range: () => {
        const start = startOfDay(addDays(new Date(), -7))
        const end = endOfDay(new Date());
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
    {
      label: "Últimos 30 días",
      range: () => {
        const start = startOfDay(addDays(new Date(), -30))
        const end = endOfDay(new Date());
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
    {
      label: "Este mes",
      range: () => {
        const start = startOfMonth(new Date())
        const end = endOfDay(new Date());
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
    {
      label: "Mes pasado",
      range: () => {
        const start = startOfMonth(addMonths(new Date(), -1))
        const end = endOfMonth(addMonths(new Date(), -1));
        return {
          startDate: start,
          endDate: end,
        };
      },
    },
  ]);