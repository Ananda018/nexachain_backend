import mongoose from "mongoose";
import { REFERRAL_LEVEL_RATES } from "../constants.js";
import { ReferralIncome } from "../models/referralIncome.model.js";
import { User } from "../models/user.model.js";

const distributeReferralIncome = async ({ investorId, investmentId, amount, session = null }) => {
  const earnings = [];
  let currentUser = await User.findById(investorId).select("referredBy").session(session);

  for (let index = 0; index < REFERRAL_LEVEL_RATES.length; index += 1) {
    if (!currentUser?.referredBy) break;

    const receiver = await User.findById(currentUser.referredBy).session(session);
    if (!receiver || receiver.accountStatus !== "Active") break;

    const level = index + 1;
    const incomeAmount = Number((amount * REFERRAL_LEVEL_RATES[index]).toFixed(2));

    const result = await ReferralIncome.updateOne(
      {
        receiver: receiver._id,
        generatedBy: investorId,
        investment: investmentId,
        level,
      },
      {
        $setOnInsert: {
          receiver: receiver._id,
          generatedBy: investorId,
          investment: investmentId,
          level,
          incomeAmount,
          date: new Date(),
        },
      },
      { upsert: true, session }
    );

    if (result.upsertedCount === 1) {
      await User.updateOne(
        { _id: receiver._id },
        {
          $inc: {
            walletBalance: incomeAmount,
            totalLevelIncomeEarned: incomeAmount,
          },
        },
        { session }
      );

      earnings.push({ receiver: receiver._id, level, incomeAmount });
    }

    currentUser = receiver;
  }

  return earnings;
};

const buildReferralTree = async (userId) => {
  const rootId = new mongoose.Types.ObjectId(userId);

  const users = await User.aggregate([
    { $match: { _id: rootId } },
    {
      $graphLookup: {
        from: "users",
        startWith: "$_id",
        connectFromField: "_id",
        connectToField: "referredBy",
        as: "descendants",
        maxDepth: 10,
        depthField: "level",
      },
    },
    {
      $project: {
        fullName: 1,
        email: 1,
        referralCode: 1,
        descendants: {
          _id: 1,
          fullName: 1,
          email: 1,
          referralCode: 1,
          referredBy: 1,
          level: 1,
        },
      },
    },
  ]);

  if (!users.length) return null;

  const root = {
    _id: users[0]._id,
    fullName: users[0].fullName,
    email: users[0].email,
    referralCode: users[0].referralCode,
    children: [],
  };

  const byId = new Map([[String(root._id), root]]);
  users[0].descendants
    .sort((a, b) => a.level - b.level)
    .forEach((user) => {
      byId.set(String(user._id), {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        referralCode: user.referralCode,
        children: [],
      });
    });

  users[0].descendants.forEach((user) => {
    const node = byId.get(String(user._id));
    const parent = byId.get(String(user.referredBy));
    if (parent) parent.children.push(node);
  });

  return root;
};

export { buildReferralTree, distributeReferralIncome };
