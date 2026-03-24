// src/store/organizationSlice.js
import { createSlice } from '@reduxjs/toolkit';
import { ORGANIZATIONS } from '../config/constants';
// console.log(ORGANIZATIONS)
const initialState = {
  OrgIds: ORGANIZATIONS[0].id,
  OrgName: ORGANIZATIONS[0].name
};

const organizationSlice = createSlice({
  name: 'organization',
  initialState,
  reducers: {
    setOrganization(state, action) {
      const orgObj = ORGANIZATIONS.find(o => o.id === action.payload);
      state.OrgIds = orgObj ? orgObj.id : null;
      state.OrgName = orgObj ? orgObj.name : '';
    }
  }
});

export const { setOrganization } = organizationSlice.actions;
export default organizationSlice.reducer;
