import { BikeModel, ElectricBikeModel } from './models.js';

export const fetchBikeData = async () => {
  try {
    const res = await fetch('./data/bikes.json');
    if (!res.ok) throw new Error(`HTTP შეცდომა: ${res.status}`);
    const data = await res.json();

    // JSON მონაცემების გარდაქმნა კლასის ობიექტებად (map)
    data.models = data.models.map(m =>
      m.type === 'eroad' ? new ElectricBikeModel(m) : new BikeModel(m)
    );
    return data;
  } catch (err) {
    console.error('მონაცემების ჩატვირთვის შეცდომა:', err);
    throw err;
  }
};
