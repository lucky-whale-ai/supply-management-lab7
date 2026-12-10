import { DataTypes } from "sequelize";
import { isCalendarDate } from "../validation.js";

export function textField(label, limit, optional = false) {
  return {
    type: DataTypes.STRING(limit),
    allowNull: false,
    ...(optional ? { defaultValue: "" } : {}),
    validate: {
      notNull: { msg: `Заполните поле «${label}».` },
      ...(!optional ? { notEmpty: { msg: `Заполните поле «${label}».` } } : {}),
      len: { args: [optional ? 0 : 1, limit], msg: `Поле «${label}»: не более ${limit} символов.` },
    },
  };
}

export function integerField(label) {
  return {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      notNull: { msg: `Заполните поле «${label}».` },
      isInt: { msg: `Поле «${label}» должно быть целым числом.` },
      min: { args: [1], msg: `Поле «${label}» должно быть больше нуля.` },
      max: { args: [2147483647], msg: `Поле «${label}»: слишком большое число.` },
    },
  };
}

export function dateField(label) {
  return {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      notNull: { msg: `Заполните поле «${label}».` },
      isDate: { msg: `В поле «${label}» указана неверная дата.` },
      calendarDate(value) {
        if (!isCalendarDate(value)) throw new Error(`В поле «${label}» указана несуществующая дата.`);
      },
    },
  };
}
