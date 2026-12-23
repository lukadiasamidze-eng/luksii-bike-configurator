export class BikeModel {
  constructor(data) {
    Object.assign(this, data);
  }
  getFormattedPrice() {
    return `${this.price.toLocaleString('en-US')} ₾`;
  }
}

// მემკვიდრეობა (Inheritance)
export class ElectricBikeModel extends BikeModel {
  constructor(data) {
    super(data);
    this.isElectric = true;
  }
  getSummary() {
    return `${this.use} (გარბენი: ${this.range}). ${this.weight} კგ.`;
  }
}

export class BikeConfig {
  constructor(modelId = 'mtkvari') {
    this.model = modelId;
    this.size = 'M';
    this.tier = 'signature';
    this.color = 0;
    this.logo = 0;
    this.finish = 'gloss';
    this.group = 'base';
    this.wheels = 'alloy';
    this.saddle = 'black';
    this.acc = [];
  }

  getPriceLines(DATA) {
    const m = DATA.models.find(x => x.id === this.model) || DATA.models[0];
    const t = DATA.tiers.find(x => x.id === this.tier) || DATA.tiers[0];
    const f = DATA.finish.find(x => x[0] === this.finish) || DATA.finish[0];

    const lines = [
      [`${m.name}, ზომა ${this.size}`, m.price],
      [`${t.name}: ${(t.colors[this.color] || t.colors[0])[0]}`, t.price],
      [`${f[1]} ზედაპირი`, f[2]]
    ];

    for (const [key, partGroup] of Object.entries(DATA.parts)) {
      const p = partGroup.items.find(i => i[0] === this[key]) || partGroup.items[0];
      lines.push([`${partGroup.title}: ${p[1]}`, p[3]]);
    }

    this.acc.forEach(id => {
      const a = DATA.accessories.find(x => x.id === id);
      if (a) lines.push([a.name, a.price]);
    });

    return lines;
  }

  getTotal(DATA) {
    return this.getPriceLines(DATA).reduce((sum, [, price]) => sum + price, 0);
  }
}
