import { configureStore } from '@reduxjs/toolkit';

import { uiSlice } from './ui';
import { authSlice } from './auth';
import { accountSlice } from './account';
import { userSlice } from './user';
import { categorySlice } from './category';
import { entityCategorySlice } from './entityCategory';
import { movementSlice } from './movements';
import { supplieSlice } from './supplie';
import { cropsSlice } from './crops';
import { countrySlice } from './country';
import { systemSlice } from './system';
import { licencesSlice } from './licences';
import { menuModulesSlice } from './menumodules/menuModulesSlice';
import { typeDevicesSlice } from './typedevices';
import { modulesSlice } from './modules/modulesSlice';

export const store = configureStore({
  reducer: {
    ui: uiSlice.reducer,
    auth: authSlice.reducer,
    account: accountSlice.reducer,
    user: userSlice.reducer,
    category: categorySlice.reducer,
    entityCategory: entityCategorySlice.reducer,
    movement: movementSlice.reducer,
    supplie: supplieSlice.reducer,
    crop: cropsSlice.reducer,
    country: countrySlice.reducer,
    system: systemSlice.reducer,
    licences: licencesSlice.reducer,
    menuModules: menuModulesSlice.reducer,
    typeDevices: typeDevicesSlice.reducer,
    modules: modulesSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
