import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Mock Data definitions:
  const circles = [
    { id: 'C1', name: 'Thiruvananthapuram City', units: ['Thiruvananthapuram City', 'Thiruvananthapuram Central', 'Central Workshop', 'Pappanamcode', 'Vikas Bhavan', 'Peroorkada'] },
    { id: 'C2', name: 'Neyyattinkara', units: ['Neyyattinkara', 'Vellarada', 'Kattakada', 'Parassala'] },
    { id: 'C3', name: 'Vizhinjam', units: ['Vizhinjam', 'Poovar'] },
    { id: 'C4', name: 'Nedumangad', units: ['Nedumangad', 'Palode', 'Vithura', 'Vellanad', 'Aryanad'] },
    { id: 'C5', name: 'Munnar (Special Unit)', units: ['Munnar'] },
    { id: 'C6', name: 'Ernakulam', units: ['Ernakulam', 'Angamaly', 'North Paravur', 'Regional Workshop, Aluva'] },
    { id: 'C7', name: 'Kozhikode', units: ['Kozhikode', 'Thamarassery', 'Thottilpalam', 'Vadakara', 'Regional Workshop Kozhikode'] },
    { id: 'C8', name: 'Sulthan Bathery', units: ['Sulthan Bathery', 'Kalpetta', 'Mananthavady'] },
    { id: 'C9', name: 'Kasaragod', units: ['Kasaragod'] }
  ];

  const categories = [
    'Assistant Depot Engineer', 'Charge Man', 'Electrician', 'Mechanic',
    'Assistant', 'Typist', 'Peon', 'Station Master'
  ];

  const unitPositions: Record<string, number> = {
    'Thiruvananthapuram City': 0,
    'Thiruvananthapuram Central': 5,
    'Nedumangad': 20,
    'Kollam': 70,
    'Ernakulam': 220,
    'Munnar': 280,
    'Kozhikode': 380,
    'Kasaragod': 560
  };

  function getDistance(unitA: string, unitB: string) {
    if (unitA === unitB) return 0;
    const a = unitPositions[unitA] !== undefined ? unitPositions[unitA] : 0;
    const b = unitPositions[unitB] !== undefined ? unitPositions[unitB] : 0;
    return Math.abs(a - b);
  }

  const units: any[] = [
    { id: 'U1', name: 'Thiruvananthapuram City', circleName: 'Thiruvananthapuram City', zone: 'South', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 12, 'Assistant': 6, 'Typist': 2, 'Peon': 3, 'Station Master': 1 } },
    { id: 'U2', name: 'Thiruvananthapuram Central', circleName: 'Thiruvananthapuram City', zone: 'South', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 15, 'Assistant': 8, 'Typist': 3, 'Peon': 4, 'Station Master': 2 } },
    { id: 'U3', name: 'Kollam', circleName: 'Kollam', zone: 'South', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 8, 'Assistant': 4, 'Typist': 2, 'Peon': 2, 'Station Master': 1 } },
    { id: 'U4', name: 'Ernakulam', circleName: 'Ernakulam', zone: 'Central', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 20, 'Assistant': 10, 'Typist': 5, 'Peon': 5, 'Station Master': 2 } },
    { id: 'U5', name: 'Munnar', circleName: 'Munnar', zone: 'Central', isSpecialUnit: true, sanctionedStrength: { 'Mechanic': 5, 'Assistant': 2, 'Typist': 1, 'Peon': 1, 'Station Master': 1 } },
    { id: 'U6', name: 'Kozhikode', circleName: 'Kozhikode', zone: 'North', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 12, 'Assistant': 6, 'Typist': 3, 'Peon': 3, 'Station Master': 1 } },
    { id: 'U7', name: 'Kasaragod', circleName: 'Kasaragod', zone: 'North', isSpecialUnit: true, sanctionedStrength: { 'Mechanic': 6, 'Assistant': 3, 'Typist': 1, 'Peon': 1, 'Station Master': 1 } },
    { id: 'U8', name: 'Nedumangad', circleName: 'Nedumangad', zone: 'South', isSpecialUnit: false, sanctionedStrength: { 'Mechanic': 5, 'Assistant': 3, 'Typist': 1, 'Peon': 2, 'Station Master': 1 } },
  ];

  let employees: any[] = [
    { id: 'E1', penNumber: 'PEN1001', name: 'John Doe', dob: '1970-05-15', category: 'Mechanic', currentUnit: 'Thiruvananthapuram City', homeUnit: 'Thiruvananthapuram City', monthsInCurrentUnit: 60, workingAs: 'Inspector', leaveReason: '', leaveMonths: 0, lightDutyAs: '', dateOfEntryInService: '2019-01-15', dateOfEntry: '2021-05-20' },
    { id: 'E2', penNumber: 'PEN1002', name: 'Jane Smith', dob: '1966-07-20', category: 'Assistant', currentUnit: 'Ernakulam', homeUnit: 'Thiruvananthapuram City', monthsInCurrentUnit: 18, workingAs: '', leaveReason: '', leaveMonths: 0, lightDutyAs: '', dateOfEntryInService: '2023-11-20', dateOfEntry: '2024-11-20' },
    { id: 'E3', penNumber: 'PEN1003', name: 'Bob Johnson', dob: '1961-02-10', category: 'Station Master', currentUnit: 'Munnar', homeUnit: 'Nedumangad', monthsInCurrentUnit: 14, workingAs: '', leaveReason: 'Medical Leave', leaveMonths: 4, lightDutyAs: '', dateOfEntryInService: '2020-03-10', dateOfEntry: '2025-03-20' },
    { id: 'E4', penNumber: 'PEN1004', name: 'Alice Williams', dob: '1985-08-30', category: 'Typist', currentUnit: 'Kozhikode', homeUnit: 'Kozhikode', monthsInCurrentUnit: 3, workingAs: '', leaveReason: '', leaveMonths: 0, lightDutyAs: '', dateOfEntryInService: '2024-02-05', dateOfEntry: '2026-02-20' },
    { id: 'E5', penNumber: 'PEN1005', name: 'Charlie Brown', dob: '1990-12-05', category: 'Electrician', currentUnit: 'Ernakulam', homeUnit: 'Kasaragod', monthsInCurrentUnit: 6, workingAs: '', leaveReason: '', leaveMonths: 0, lightDutyAs: 'Helper', dateOfEntryInService: '2023-11-20', dateOfEntry: '2025-11-20' },
    { id: 'E6', penNumber: 'PEN1006', name: 'David Lee', dob: '1968-10-15', category: 'Peon', currentUnit: 'Kasaragod', homeUnit: 'Ernakulam', monthsInCurrentUnit: 10, workingAs: '', leaveReason: 'LWA', leaveMonths: 8, lightDutyAs: '', dateOfEntryInService: '2012-07-15', dateOfEntry: '2025-07-20' },
  ].map(emp => ({ ...emp, isDeleted: false, leaveMonths: emp.leaveMonths || 0, suspensionReason: '', deputationTo: '', trainingType: '', workArrangementUnit: '', workArrangementFromDate: '', workArrangementToDate: '', workArrangementReason: '', workArrangementOrderNo: '', distanceToHome: getDistance(emp.currentUnit, emp.homeUnit) }));

  let categoriesData = [
    { id: 'C1', code: 'MECH', name: 'Mechanic', group: 'Mechanical Wing', designationLevel: 1, department: 'Mechanical', categoryType: 'Technical', transferType: 'State', seniorityType: 'Unit', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: false, displayOrder: 1, colorCode: '#ef4444', isActive: true },
    { id: 'C2', code: 'ELEC', name: 'Electrician', group: 'Mechanical Wing', designationLevel: 1, department: 'Mechanical', categoryType: 'Technical', transferType: 'State', seniorityType: 'Unit', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: false, displayOrder: 2, colorCode: '#f97316', isActive: true },
    { id: 'C3', code: 'ASST', name: 'Assistant', group: 'Ministerial Wing', designationLevel: 2, department: 'Ministerial', categoryType: 'Admin', transferType: 'State', seniorityType: 'State', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: false, displayOrder: 3, colorCode: '#10b981', isActive: true },
    { id: 'C4', code: 'TYP', name: 'Typist', group: 'Ministerial Wing', designationLevel: 3, department: 'Ministerial', categoryType: 'Admin', transferType: 'State', seniorityType: 'State', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: false, displayOrder: 4, colorCode: '#06b6d4', isActive: true },
    { id: 'C5', code: 'PEON', name: 'Peon', group: 'Ministerial Wing', designationLevel: 4, department: 'Ministerial', categoryType: 'Admin', transferType: 'District', seniorityType: 'District', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: false, displayOrder: 5, colorCode: '#6366f1', isActive: true },
    { id: 'C6', code: 'SM', name: 'Station Master', group: 'Operating Wing', designationLevel: 2, department: 'Operating', categoryType: 'Operations', transferType: 'State', seniorityType: 'State', sanctionedStrengthEnabled: true, isLowStrengthCategory: false, isSpecialCategory: true, displayOrder: 6, colorCode: '#8b5cf6', isActive: true },
  ];

  let categoryGroupsData = [
    { id: 'CG1', name: 'Mechanical Wing', description: 'Technical staff for maintenance', color: '#ef4444', displayOrder: 1 },
    { id: 'CG2', name: 'Ministerial Wing', description: 'Administrative staff', color: '#10b981', displayOrder: 2 },
    { id: 'CG3', name: 'Operating Wing', description: 'Operations and management staff', color: '#8b5cf6', displayOrder: 3 }
  ];

  let historyEvents: any[] = [];
  function addHistory(event: any) {
    historyEvents.unshift({
      id: `H${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString(),
      ...event
    });
  }

  // Pre-seed some history
  addHistory({ employeeId: 'E1', penNumber: 'PEN1001', eventType: 'Employee Created', newUnit: 'Thiruvananthapuram City', newCategory: 'Mechanic', remarks: 'Initial DB Seed' });

  app.get('/api/history', (req, res) => {
    res.json(historyEvents);
  });

  app.get('/api/circles', (req, res) => {
    res.json(circles);
  });

  app.get('/api/units', (req, res) => {
    res.json(units);
  });

  app.get('/api/categories', (req, res) => {
    res.json({ categories: categoriesData, groups: categoryGroupsData });
  });

  app.post('/api/categories', (req, res) => {
    const newCategory = { id: `C${Date.now()}`, ...req.body, isActive: true };
    categoriesData.push(newCategory);
    res.json({ success: true, category: newCategory });
  });

  app.put('/api/categories/:id', (req, res) => {
    const { id } = req.params;
    const index = categoriesData.findIndex(c => c.id === id);
    if (index === -1) return res.status(404).json({ error: "Category not found" });
    categoriesData[index] = { ...categoriesData[index], ...req.body };
    // update all employees if name changed
    if (req.body.name && req.body.name !== categoriesData[index].name) {
      employees.forEach(emp => {
        if (emp.category === categoriesData[index].name) {
          emp.category = req.body.name;
        }
      });
    }
    res.json({ success: true, category: categoriesData[index] });
  });

  app.delete('/api/categories/:id', (req, res) => {
    const index = categoriesData.findIndex(c => c.id === req.params.id);
    if (index > -1) {
      const inUse = employees.some(e => e.category === categoriesData[index].name);
      if (inUse) {
         categoriesData[index].isActive = false; // soft delete
      } else {
         categoriesData.splice(index, 1);
      }
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Not found" });
    }
  });

  app.post('/api/categories/merge', (req, res) => {
    const { sourceIds, targetId } = req.body;
    const target = categoriesData.find(c => c.id === targetId);
    if (!target) return res.status(404).json({ error: "Target category not found" });
    
    // Update employees
    sourceIds.forEach((sId: string) => {
       const source = categoriesData.find(c => c.id === sId);
       if (source) {
          employees.forEach(emp => {
             if (emp.category === source.name) {
                emp.category = target.name;
             }
          });
          // deactivate source categories
          source.isActive = false;
       }
    });
    res.json({ success: true });
  });

  app.post('/api/category-groups', (req, res) => {
    const newGroup = { id: `CG${Date.now()}`, ...req.body };
    categoryGroupsData.push(newGroup);
    res.json({ success: true, group: newGroup });
  });

  app.post('/api/units/bulk-strength', (req, res) => {
    const { updates } = req.body;
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: "Invalid data format" });
    }
    let updatedCount = 0;
    updates.forEach(update => {
      const { unitName, category, strength, badaliStrength } = update;
      const unit = units.find(u => u.name === unitName);
      if (unit && category) {
        if (!unit.sanctionedStrength) {
          unit.sanctionedStrength = {};
        }
        if (!(unit as any).sanctionedBadaliStrength) {
          (unit as any).sanctionedBadaliStrength = {};
        }
        
        unit.sanctionedStrength[category] = Number(strength) || 0;
        if (badaliStrength !== undefined) {
           (unit as any).sanctionedBadaliStrength[category] = Number(badaliStrength) || 0;
        }
        updatedCount++;
      }
    });
    res.json({ success: true, updatedCount });
  });

  app.put('/api/category-groups/:id', (req, res) => {
    const index = categoryGroupsData.findIndex(g => g.id === req.params.id);
    if (index > -1) {
       categoryGroupsData[index] = { ...categoryGroupsData[index], ...req.body };
       res.json({ success: true, group: categoryGroupsData[index] });
    } else {
       res.status(404).json({ error: "Not found" });
    }
  });

  app.delete('/api/category-groups/:id', (req, res) => {
    const index = categoryGroupsData.findIndex(g => g.id === req.params.id);
    if (index > -1) {
       const groupName = categoryGroupsData[index].name;
       // move categories in this group to unassigned
       categoriesData.forEach(c => {
         if (c.group === groupName) c.group = '';
       });
       categoryGroupsData.splice(index, 1);
       res.json({ success: true });
    } else {
       res.status(404).json({ error: "Not found" });
    }
  });

  app.post('/api/employees', (req, res) => {
    const { penNumber, name, dob, category, currentUnit, homeUnit, monthsInCurrentUnit, dateOfEntry, timeOfEntry, workingAs, leaveReason, leaveMonths, lightDutyAs, dateOfEntryInService, suspensionReason, deputationTo, trainingType, workArrangementUnit, workArrangementFromDate, workArrangementToDate, workArrangementReason, workArrangementOrderNo, isDeceased, isBadali } = req.body;
    let computedMonths = Number(monthsInCurrentUnit) || 0;
    if (dateOfEntry) {
      const entry = new Date(dateOfEntry);
      const now = new Date();
      if (!isNaN(entry.getTime())) {
        computedMonths = (now.getFullYear() - entry.getFullYear()) * 12 + now.getMonth() - entry.getMonth();
        if (computedMonths < 0) computedMonths = 0;
      }
    }
    const newEmp = {
      id: `E${Date.now()}`,
      penNumber,
      name,
      dob: dob || '',
      category,
      currentUnit,
      homeUnit,
      monthsInCurrentUnit: computedMonths,
      workingAs: workingAs || '',
      leaveReason: leaveReason || '',
      leaveMonths: Number(leaveMonths) || 0,
      lightDutyAs: lightDutyAs || '',
      dateOfEntryInService: dateOfEntryInService || dateOfEntry || '',
      dateOfEntry: dateOfEntry || '',
      isDeleted: false,
      isDeceased: isDeceased || false,
      isBadali: isBadali || false,
      suspensionReason: suspensionReason || '',
      deputationTo: deputationTo || '',
      trainingType: trainingType || '',
      workArrangementUnit: workArrangementUnit || '',
      workArrangementFromDate: workArrangementFromDate || '',
      workArrangementToDate: workArrangementToDate || '',
      workArrangementReason: workArrangementReason || '',
      workArrangementOrderNo: workArrangementOrderNo || '',
      distanceToHome: getDistance(currentUnit, homeUnit)
    };
    employees.push(newEmp);
    addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Employee Created', newUnit: newEmp.currentUnit, newCategory: newEmp.category });
    res.json({ success: true, employee: newEmp });
  });

  app.put('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    const index = employees.findIndex(e => e.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Employee not found" });
    }
    const oldEmp = employees[index];
    const { penNumber, name, dob, category, currentUnit, homeUnit, monthsInCurrentUnit, dateOfEntry, workingAs, leaveReason, leaveMonths, lightDutyAs, dateOfEntryInService, suspensionReason, deputationTo, trainingType, workArrangementUnit, workArrangementFromDate, workArrangementToDate, workArrangementReason, workArrangementOrderNo, isDeceased, isBadali } = req.body;
    let computedMonths = Number(monthsInCurrentUnit) || 0;
    if (dateOfEntry) {
      const entry = new Date(dateOfEntry);
      const now = new Date();
      if (!isNaN(entry.getTime())) {
        computedMonths = (now.getFullYear() - entry.getFullYear()) * 12 + now.getMonth() - entry.getMonth();
        if (computedMonths < 0) computedMonths = 0;
      }
    }
    
    employees[index] = {
      ...employees[index],
      penNumber: penNumber !== undefined ? penNumber : employees[index].penNumber,
      name: name !== undefined ? name : employees[index].name,
      dob: dob !== undefined ? dob : employees[index].dob,
      category: category !== undefined ? category : employees[index].category,
      currentUnit: currentUnit !== undefined ? currentUnit : employees[index].currentUnit,
      homeUnit: homeUnit !== undefined ? homeUnit : employees[index].homeUnit,
      monthsInCurrentUnit: dateOfEntry ? computedMonths : (monthsInCurrentUnit !== undefined ? Number(monthsInCurrentUnit) : employees[index].monthsInCurrentUnit),
      workingAs: workingAs !== undefined ? workingAs : employees[index].workingAs,
      leaveReason: leaveReason !== undefined ? leaveReason : employees[index].leaveReason,
      leaveMonths: leaveMonths !== undefined ? Number(leaveMonths) : employees[index].leaveMonths,
      lightDutyAs: lightDutyAs !== undefined ? lightDutyAs : employees[index].lightDutyAs,
      dateOfEntryInService: dateOfEntryInService !== undefined ? dateOfEntryInService : employees[index].dateOfEntryInService,
      dateOfEntry: dateOfEntry !== undefined ? dateOfEntry : employees[index].dateOfEntry,
      suspensionReason: suspensionReason !== undefined ? suspensionReason : employees[index].suspensionReason,
      deputationTo: deputationTo !== undefined ? deputationTo : employees[index].deputationTo,
      trainingType: trainingType !== undefined ? trainingType : employees[index].trainingType,
      workArrangementUnit: workArrangementUnit !== undefined ? workArrangementUnit : employees[index].workArrangementUnit,
      workArrangementFromDate: workArrangementFromDate !== undefined ? workArrangementFromDate : employees[index].workArrangementFromDate,
      workArrangementToDate: workArrangementToDate !== undefined ? workArrangementToDate : employees[index].workArrangementToDate,
      workArrangementReason: workArrangementReason !== undefined ? workArrangementReason : employees[index].workArrangementReason,
      workArrangementOrderNo: workArrangementOrderNo !== undefined ? workArrangementOrderNo : employees[index].workArrangementOrderNo,
      isDeceased: isDeceased !== undefined ? isDeceased : employees[index].isDeceased,
      isBadali: isBadali !== undefined ? isBadali : employees[index].isBadali,
      distanceToHome: getDistance(currentUnit || employees[index].currentUnit, homeUnit || employees[index].homeUnit)
    };
    
    const newEmp = employees[index];
    let eventType = 'Edited Employee Details';
    let remarks = '';
    
    if (oldEmp.currentUnit !== newEmp.currentUnit) {
       eventType = 'Administrative Transfer';
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType, oldUnit: oldEmp.currentUnit, newUnit: newEmp.currentUnit, remarks: 'Unit changed via Edit' });
    }
    if (!!oldEmp.isBadali !== !!newEmp.isBadali) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: newEmp.isBadali ? 'Badali Status Added' : 'Badali Status Removed', remarks: `Employee is now marked as ${newEmp.isBadali ? 'Badali' : 'Permanent'}` });
    }
    if (oldEmp.category !== newEmp.category) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Change of Category', oldCategory: oldEmp.category, newCategory: newEmp.category });
    }
    if (oldEmp.workingAs !== newEmp.workingAs && newEmp.workingAs) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Other Duty Assignment', remarks: `Assigned as ${newEmp.workingAs}` });
    }
    if (oldEmp.lightDutyAs !== newEmp.lightDutyAs && newEmp.lightDutyAs) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Light Duty Assignment', remarks: `Assigned as ${newEmp.lightDutyAs}` });
    }
    if (!oldEmp.leaveReason && newEmp.leaveReason) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Leave Started', remarks: `Reason: ${newEmp.leaveReason}` });
    }
    if (oldEmp.leaveReason && !newEmp.leaveReason) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Leave Ended', remarks: `Returned from ${oldEmp.leaveReason}` });
    }
    if (oldEmp.homeUnit !== newEmp.homeUnit) {
       addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Home Unit Change', oldUnit: oldEmp.homeUnit, newUnit: newEmp.homeUnit, remarks: 'Home Unit changed' });
    }

    addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Edited Employee Details', remarks: 'General Details Updated' });
    
    res.json({ success: true, employee: employees[index] });
  });

  app.post('/api/employees/bulk', (req, res) => {
    const { employees: bulkList } = req.body;
    if (!Array.isArray(bulkList)) {
       return res.status(400).json({ error: "Invalid data format" });
    }
    const added = [];
    bulkList.forEach(emp => {
      let computedMonths = Number(emp.monthsInCurrentUnit) || 0;
      if (emp.dateOfEntry) {
        const entry = new Date(emp.dateOfEntry);
        const now = new Date();
        if (!isNaN(entry.getTime())) {
          computedMonths = (now.getFullYear() - entry.getFullYear()) * 12 + now.getMonth() - entry.getMonth();
          if (computedMonths < 0) computedMonths = 0;
        }
      }
      const newEmp = {
        id: `E${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        penNumber: emp.penNumber || '',
        name: emp.name || 'Unknown',
        category: emp.category || 'Assistant',
        currentUnit: emp.currentUnit || '',
        homeUnit: emp.homeUnit || '',
        monthsInCurrentUnit: computedMonths,
        workingAs: emp.workingAs || '',
        leaveReason: emp.leaveReason || '',
        leaveMonths: Number(emp.leaveMonths) || 0,
        lightDutyAs: emp.lightDutyAs || '',
        dateOfEntryInService: emp.dateOfEntryInService || emp.dateOfEntry || '',
        dateOfEntry: emp.dateOfEntry || '',
        isDeleted: false,
        isBadali: emp.isBadali || (emp.category?.toLowerCase().includes('badali')),
        suspensionReason: '',
        deputationTo: '',
        trainingType: '',
        distanceToHome: getDistance(emp.currentUnit || '', emp.homeUnit || '')
      };
      employees.push(newEmp);
      added.push(newEmp);
      addHistory({ employeeId: newEmp.id, penNumber: newEmp.penNumber, eventType: 'Employee Created', newUnit: newEmp.currentUnit, newCategory: newEmp.category, remarks: 'Bulk Upload' });
    });
    res.json({ success: true, added });
  });

  app.delete('/api/employees/:id', (req, res) => {
    const { id } = req.params;
    const emp = employees.find(e => e.id === id);
    if (emp && !emp.isDeleted) {
      emp.isDeleted = true;
      addHistory({ employeeId: emp.id, penNumber: emp.penNumber, eventType: 'Deletion (Soft Delete)', remarks: 'Employee marked as deleted' });
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Employee not found or already deleted" });
    }
  });

  app.post('/api/employees/:id/restore', (req, res) => {
    const { id } = req.params;
    const emp = employees.find(e => e.id === id);
    if (emp && emp.isDeleted) {
      emp.isDeleted = false;
      addHistory({ employeeId: emp.id, penNumber: emp.penNumber, eventType: 'Rejoining', remarks: 'Employee restored from deletion' });
      res.json({ success: true, employee: emp });
    } else {
      res.status(404).json({ error: "Employee not found or not deleted" });
    }
  });

  app.get('/api/employees', (req, res) => {
    // calculate eligibility on the fly
    const list = employees
      .filter(e => !e.isDeleted && !e.isDeceased)
      .map(emp => {
      let isEligible = false;
      let requiredIncumbencyMonths = 36; // <= 100km is 3 years
      if (emp.currentUnit !== emp.homeUnit) {
        if (emp.distanceToHome > 300) {
           requiredIncumbencyMonths = 12;
        } else if (emp.distanceToHome >= 100) {
           requiredIncumbencyMonths = 24;
        }
        
        let unitDetails = units.find(u => u.name === emp.currentUnit);
        if (unitDetails?.isSpecialUnit) {
           requiredIncumbencyMonths = 12; // Special units overriding incumbency distance 
        }

        // Under KSRTC transfer guidance, when an employee takes leave, the incumbency period is increased accordingly.
        if (emp.leaveMonths) {
          requiredIncumbencyMonths += Number(emp.leaveMonths);
        }

        if (emp.monthsInCurrentUnit >= requiredIncumbencyMonths) {
          isEligible = true;
        }
      }

      return {
        ...emp,
        requiredIncumbencyMonths,
        isEligible
      };
    });
    res.json(list);
  });

  app.get('/api/employees/deceased', (req, res) => {
    const list = employees.filter(e => !e.isDeleted && e.isDeceased);
    res.json(list);
  });

  app.post('/api/transfers/apply', (req, res) => {
     // simple transfer logic
     const { employeeId, targetUnit, targetDate } = req.body;
     const empIndex = employees.findIndex(e => e.id === employeeId);
     if(empIndex >= 0) {
         const oldUnit = employees[empIndex].currentUnit;
         employees[empIndex].currentUnit = targetUnit;
         employees[empIndex].monthsInCurrentUnit = 0; // reset
         if (targetDate) {
           employees[empIndex].dateOfEntry = targetDate;
         } else {
           const today = new Date();
           employees[empIndex].dateOfEntry = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
         }
         // recalculate distance roughly (mock)
         employees[empIndex].distanceToHome = getDistance(targetUnit, employees[empIndex].homeUnit); 
         
         addHistory({ employeeId: employees[empIndex].id, penNumber: employees[empIndex].penNumber, eventType: 'Transfer', oldUnit, newUnit: targetUnit, remarks: 'Manual Transfer' });
         
         res.json({ success: true, employee: employees[empIndex] });
     } else {
         res.status(404).json({ error: "Employee not found" });
     }
  });

  app.post('/api/transfers/bulk-apply', (req, res) => {
     const { transfers } = req.body; // array of { penNumber, targetUnit, targetDate }
     if (!Array.isArray(transfers)) {
         return res.status(400).json({ error: "Invalid data format" });
     }
     const updated = [];
     transfers.forEach(transfer => {
         const empIndex = employees.findIndex(e => e.penNumber === transfer.penNumber);
         if (empIndex >= 0) {
             const oldUnit = employees[empIndex].currentUnit;
             employees[empIndex].currentUnit = transfer.targetUnit;
             employees[empIndex].monthsInCurrentUnit = 0;
             if (transfer.targetDate) {
               employees[empIndex].dateOfEntry = transfer.targetDate;
             } else {
               const today = new Date();
               employees[empIndex].dateOfEntry = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
             }
             employees[empIndex].distanceToHome = getDistance(transfer.targetUnit, employees[empIndex].homeUnit);
             updated.push(employees[empIndex]);
             
             addHistory({ employeeId: employees[empIndex].id, penNumber: employees[empIndex].penNumber, eventType: 'Bulk Transfer', oldUnit, newUnit: transfer.targetUnit, remarks: 'Bulk Transfer Applied' });
         }
     });
     res.json({ success: true, updated });
  });

  app.post('/api/employees/:id/work-arrangement', (req, res) => {
    const { id } = req.params;
    const { targetUnit, fromDate, toDate, reason, orderNo } = req.body;
    const emp = employees.find(e => e.id === id);
    if (!emp) return res.status(404).json({ error: "Employee not found" });
    
    emp.workArrangementUnit = targetUnit;
    emp.workArrangementFromDate = fromDate;
    emp.workArrangementToDate = toDate;
    emp.workArrangementReason = reason;
    emp.workArrangementOrderNo = orderNo;
    
    addHistory({ 
      employeeId: emp.id, 
      penNumber: emp.penNumber, 
      eventType: 'Work Arrangement Started', 
      oldUnit: emp.currentUnit, 
      newUnit: targetUnit, 
      remarks: `WA from ${fromDate} to ${toDate}. Reason: ${reason}` 
    });
    
    res.json({ success: true, employee: emp });
  });

  app.post('/api/employees/:id/end-work-arrangement', (req, res) => {
    const { id } = req.params;
    const emp = employees.find(e => e.id === id);
    if (!emp) return res.status(404).json({ error: "Employee not found" });
    
    const waUnit = emp.workArrangementUnit;
    emp.workArrangementUnit = '';
    emp.workArrangementFromDate = '';
    emp.workArrangementToDate = '';
    emp.workArrangementReason = '';
    emp.workArrangementOrderNo = '';
    
    addHistory({ 
      employeeId: emp.id, 
      penNumber: emp.penNumber, 
      eventType: 'Work Arrangement Ended', 
      oldUnit: waUnit, 
      newUnit: emp.currentUnit, 
      remarks: `Returned to parent unit ${emp.currentUnit}` 
    });
    
    res.json({ success: true, employee: emp });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
