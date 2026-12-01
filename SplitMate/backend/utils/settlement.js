exports.minimizePayments = rows => {
  const creditors = rows.filter(x => x.balance > 0.005).map(x => ({
    userId: x.userId,
    name: x.fullName,
    amount: x.balance
  }));
  const debtors = rows.filter(x => x.balance < -0.005).map(x => ({
    userId: x.userId,
    name: x.fullName,
    amount: -x.balance
  }));
  const out = [];
  let i = 0,
    j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0.005) out.push({
      fromUserId: debtors[i].userId,
      fromName: debtors[i].name,
      toUserId: creditors[j].userId,
      toName: creditors[j].name,
      amount: Math.round(amount * 100) / 100
    });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount < 0.005) i++;
    if (creditors[j].amount < 0.005) j++;
  }
  return out;
};
