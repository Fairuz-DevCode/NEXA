// Figma Plugin Script to import all 199 variables from FigCraft
// Generated automatically
(async function() {
  try {
    figma.notify("⏳ Sedang mengimpor variabel...");

    const varMap = {}; // old_id -> figma variable
    const colMap = {}; // col_name -> figma collection
    const modeMap = {}; // old_mode_id -> figma mode_id

    // 1. Create Collections & Modes
    // Collection: Brand
    const col_Brand = figma.variables.createVariableCollection("Brand");
    colMap["Brand"] = col_Brand;
    col_Brand.renameMode(col_Brand.modes[0].modeId, "Mode 1");
    modeMap["VariableCollectionId:30064771073/mode1"] = col_Brand.modes[0].modeId;

    // Collection: Responsive
    const col_Responsive = figma.variables.createVariableCollection("Responsive");
    colMap["Responsive"] = col_Responsive;
    col_Responsive.renameMode(col_Responsive.modes[0].modeId, "Desktop");
    modeMap["VariableCollectionId:30064771188/mode1"] = col_Responsive.modes[0].modeId;
    const m_VariableCollectionId_30064771188_mode30064771362 = col_Responsive.addMode("Mobile");
    modeMap["VariableCollectionId:30064771188/mode30064771362"] = m_VariableCollectionId_30064771188_mode30064771362;

    // Collection: Alias
    const col_Alias = figma.variables.createVariableCollection("Alias");
    colMap["Alias"] = col_Alias;
    col_Alias.renameMode(col_Alias.modes[0].modeId, "Brand 1");
    modeMap["VariableCollectionId:30064771074/mode1"] = col_Alias.modes[0].modeId;

    // Collection: Mapped
    const col_Mapped = figma.variables.createVariableCollection("Mapped");
    colMap["Mapped"] = col_Mapped;
    col_Mapped.renameMode(col_Mapped.modes[0].modeId, "light");
    modeMap["VariableCollectionId:30064771075/mode1"] = col_Mapped.modes[0].modeId;
    const m_VariableCollectionId_30064771075_mode30064771349 = col_Mapped.addMode("dark");
    modeMap["VariableCollectionId:30064771075/mode30064771349"] = m_VariableCollectionId_30064771075_mode30064771349;

    // 2. Create Raw Variables (Brand & Responsive)
    // --- Brand ---
    {
      const v = figma.variables.createVariable("typography/font-family/Headings", colMap["Brand"].id, "STRING");
      v.description = "Inter - Primary sans-serif font family";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "monospace");
      varMap["VariableID:25769803901"] = v;
    }
    {
      const v = figma.variables.createVariable("typography/font-family/Body", colMap["Brand"].id, "STRING");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "fraunces");
      varMap["VariableID:25769803912"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/800", colMap["Brand"].id, "COLOR");
      v.description = "Red 800";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.3450980484485626, g: 0.05882352963089943, b: 0.05882352963089943, a: 1.0 });
      varMap["VariableID:25769803914"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/700", colMap["Brand"].id, "COLOR");
      v.description = "Red 700";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.5176470875740051, g: 0.09019608050584793, b: 0.09019608050584793, a: 1.0 });
      varMap["VariableID:25769803915"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/600", colMap["Brand"].id, "COLOR");
      v.description = "Red 600";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.6901960968971252, g: 0.11764705926179886, b: 0.11764705926179886, a: 1.0 });
      varMap["VariableID:25769803916"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/500", colMap["Brand"].id, "COLOR");
      v.description = "Red 500 (Base)";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8627451062202454, g: 0.14901961386203766, b: 0.14901961386203766, a: 1.0 });
      varMap["VariableID:25769803917"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/400", colMap["Brand"].id, "COLOR");
      v.description = "Red 400";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8901960849761963, g: 0.3176470696926117, b: 0.3176470696926117, a: 1.0 });
      varMap["VariableID:25769803918"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/300", colMap["Brand"].id, "COLOR");
      v.description = "Red 300";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9176470637321472, g: 0.4901960790157318, b: 0.4901960790157318, a: 1.0 });
      varMap["VariableID:25769803919"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/200", colMap["Brand"].id, "COLOR");
      v.description = "Red 200";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9450980424880981, g: 0.658823549747467, b: 0.658823549747467, a: 1.0 });
      varMap["VariableID:25769803920"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/100", colMap["Brand"].id, "COLOR");
      v.description = "Red 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9725490212440491, g: 0.8313725590705872, b: 0.8313725590705872, a: 1.0 });
      varMap["VariableID:25769803921"] = v;
    }
    {
      const v = figma.variables.createVariable("color/red/50", colMap["Brand"].id, "COLOR");
      v.description = "Red 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9960784316062927, g: 0.9490196108818054, b: 0.9490196108818054, a: 1.0 });
      varMap["VariableID:30064771252"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/800", colMap["Brand"].id, "COLOR");
      v.description = "Warning 800";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.34117648005485535, g: 0.1882352977991104, b: 0.007843137718737125, a: 1.0 });
      varMap["VariableID:25769803923"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/700", colMap["Brand"].id, "COLOR");
      v.description = "Warning 700";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.5098039507865906, g: 0.27843138575553894, b: 0.01568627543747425, a: 1.0 });
      varMap["VariableID:25769803924"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/600", colMap["Brand"].id, "COLOR");
      v.description = "Warning 600";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.6823529601097107, g: 0.37254902720451355, b: 0.019607843831181526, a: 1.0 });
      varMap["VariableID:25769803925"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/500", colMap["Brand"].id, "COLOR");
      v.description = "Warning 500 (Base)";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8509804010391235, g: 0.46666666865348816, b: 0.0235294122248888, a: 1.0 });
      varMap["VariableID:25769803926"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/400", colMap["Brand"].id, "COLOR");
      v.description = "Warning 400";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8823529481887817, g: 0.572549045085907, b: 0.21960784494876862, a: 1.0 });
      varMap["VariableID:25769803927"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/300", colMap["Brand"].id, "COLOR");
      v.description = "Warning 300";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9098039269447327, g: 0.6784313917160034, b: 0.4156862795352936, a: 1.0 });
      varMap["VariableID:25769803928"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/200", colMap["Brand"].id, "COLOR");
      v.description = "Warning 200";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9411764740943909, g: 0.7882353067398071, b: 0.6078431606292725, a: 1.0 });
      varMap["VariableID:25769803929"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/100", colMap["Brand"].id, "COLOR");
      v.description = "Warning 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9686274528503418, g: 0.8941176533699036, b: 0.8039215803146362, a: 1.0 });
      varMap["VariableID:25769803930"] = v;
    }
    {
      const v = figma.variables.createVariable("color/amber/50", colMap["Brand"].id, "COLOR");
      v.description = "Warning 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 1.0, g: 0.9843137264251709, b: 0.9215686321258545, a: 1.0 });
      varMap["VariableID:30064771247"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/800", colMap["Brand"].id, "COLOR");
      v.description = "Green 800";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.03529411926865578, g: 0.2549019753932953, b: 0.11764705926179886, a: 1.0 });
      varMap["VariableID:25769803932"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/700", colMap["Brand"].id, "COLOR");
      v.description = "Green 700";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.05098039284348488, g: 0.3843137323856354, b: 0.1725490242242813, a: 1.0 });
      varMap["VariableID:25769803933"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/600", colMap["Brand"].id, "COLOR");
      v.description = "Green 600";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.07058823853731155, g: 0.5098039507865906, b: 0.23137255012989044, a: 1.0 });
      varMap["VariableID:25769803934"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/500", colMap["Brand"].id, "COLOR");
      v.description = "Green 500 (Base)";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.08627451211214066, g: 0.6392157077789307, b: 0.29019609093666077, a: 1.0 });
      varMap["VariableID:25769803935"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/400", colMap["Brand"].id, "COLOR");
      v.description = "Green 400";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.2705882489681244, g: 0.7098039388656616, b: 0.4313725531101227, a: 1.0 });
      varMap["VariableID:25769803936"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/300", colMap["Brand"].id, "COLOR");
      v.description = "Green 300";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.45098039507865906, g: 0.7843137383460999, b: 0.572549045085907, a: 1.0 });
      varMap["VariableID:25769803937"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/200", colMap["Brand"].id, "COLOR");
      v.description = "Green 200";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.6352941393852234, g: 0.8549019694328308, b: 0.7176470756530762, a: 1.0 });
      varMap["VariableID:25769803938"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/100", colMap["Brand"].id, "COLOR");
      v.description = "Green 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8156862854957581, g: 0.929411768913269, b: 0.8588235378265381, a: 1.0 });
      varMap["VariableID:25769803939"] = v;
    }
    {
      const v = figma.variables.createVariable("color/green/50", colMap["Brand"].id, "COLOR");
      v.description = "Green 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9411764740943909, g: 0.9921568632125854, b: 0.95686274766922, a: 1.0 });
      varMap["VariableID:30064771249"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/800", colMap["Brand"].id, "COLOR");
      v.description = "Grey 800";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.1568627506494522, g: 0.18039216101169586, b: 0.21960784494876862, a: 1.0 });
      varMap["VariableID:25769803941"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/700", colMap["Brand"].id, "COLOR");
      v.description = "Grey 700";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.23529411852359772, g: 0.27450981736183167, b: 0.32549020648002625, a: 1.0 });
      varMap["VariableID:25769803942"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/600", colMap["Brand"].id, "COLOR");
      v.description = "Grey 600";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.3137255012989044, g: 0.364705890417099, b: 0.43529412150382996, a: 1.0 });
      varMap["VariableID:25769803943"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/500", colMap["Brand"].id, "COLOR");
      v.description = "Grey 500 (Base)";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.3921568691730499, g: 0.45490196347236633, b: 0.545098066329956, a: 1.0 });
      varMap["VariableID:25769803944"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/400", colMap["Brand"].id, "COLOR");
      v.description = "Grey 400";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.5137255191802979, g: 0.5647059082984924, b: 0.6352941393852234, a: 1.0 });
      varMap["VariableID:25769803945"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/300", colMap["Brand"].id, "COLOR");
      v.description = "Grey 300";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.6352941393852234, g: 0.6745098233222961, b: 0.7254902124404907, a: 1.0 });
      varMap["VariableID:25769803946"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/200", colMap["Brand"].id, "COLOR");
      v.description = "Grey 200";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.7568627595901489, g: 0.7803921699523926, b: 0.8196078538894653, a: 1.0 });
      varMap["VariableID:25769803947"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/100", colMap["Brand"].id, "COLOR");
      v.description = "Grey 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8784313797950745, g: 0.8901960849761963, b: 0.9098039269447327, a: 1.0 });
      varMap["VariableID:25769803948"] = v;
    }
    {
      const v = figma.variables.createVariable("color/grey/50", colMap["Brand"].id, "COLOR");
      v.description = "Grey 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9725490212440491, g: 0.9803921580314636, b: 0.9882352948188782, a: 1.0 });
      varMap["VariableID:30064771250"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/800", colMap["Brand"].id, "COLOR");
      v.description = "Blue 800";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.05882352963089943, g: 0.1568627506494522, b: 0.3686274588108063, a: 1.0 });
      varMap["VariableID:25769803950"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/700", colMap["Brand"].id, "COLOR");
      v.description = "Blue 700";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.08627451211214066, g: 0.23137255012989044, b: 0.5529412031173706, a: 1.0 });
      varMap["VariableID:25769803951"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/600", colMap["Brand"].id, "COLOR");
      v.description = "Blue 600";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.11764705926179886, g: 0.30980393290519714, b: 0.7372549176216125, a: 1.0 });
      varMap["VariableID:25769803952"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/500", colMap["Brand"].id, "COLOR");
      v.description = "Blue 500 (Base)";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.14509804546833038, g: 0.38823530077934265, b: 0.9215686321258545, a: 1.0 });
      varMap["VariableID:25769803953"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/400", colMap["Brand"].id, "COLOR");
      v.description = "Blue 400";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.3176470696926117, g: 0.5098039507865906, b: 0.9372549057006836, a: 1.0 });
      varMap["VariableID:25769803954"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/300", colMap["Brand"].id, "COLOR");
      v.description = "Blue 300";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.48627451062202454, g: 0.6313725709915161, b: 0.9529411792755127, a: 1.0 });
      varMap["VariableID:25769803955"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/200", colMap["Brand"].id, "COLOR");
      v.description = "Blue 200";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.658823549747467, g: 0.7568627595901489, b: 0.9686274528503418, a: 1.0 });
      varMap["VariableID:25769803956"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/100", colMap["Brand"].id, "COLOR");
      v.description = "Blue 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.8274509906768799, g: 0.8784313797950745, b: 0.9843137264251709, a: 1.0 });
      varMap["VariableID:25769803957"] = v;
    }
    {
      const v = figma.variables.createVariable("color/blue/50", colMap["Brand"].id, "COLOR");
      v.description = "Blue 100";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.9372549057006836, g: 0.9647058844566345, b: 1.0, a: 1.0 });
      varMap["VariableID:30064771248"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/0", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 0.0);
      varMap["VariableID:30064771224"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/25", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 1.0);
      varMap["VariableID:30064771243"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/50", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 2.0);
      varMap["VariableID:30064771242"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/100", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 4.0);
      varMap["VariableID:30064771231"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/200", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 8.0);
      varMap["VariableID:30064771226"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/300", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 12.0);
      varMap["VariableID:30064771227"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/400", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 16.0);
      varMap["VariableID:30064771228"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/500", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 20.0);
      varMap["VariableID:30064771229"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/600", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 24.0);
      varMap["VariableID:30064771230"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/700", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 28.0);
      varMap["VariableID:30064771234"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/800", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 32.0);
      varMap["VariableID:30064771235"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/900", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 40.0);
      varMap["VariableID:30064771244"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/1000", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 48.0);
      varMap["VariableID:30064771246"] = v;
    }
    {
      const v = figma.variables.createVariable("scale/1100", colMap["Brand"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], 64.0);
      varMap["VariableID:30064771245"] = v;
    }
    {
      const v = figma.variables.createVariable("typography/font-weight/Regular", colMap["Brand"].id, "STRING");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "Regular ");
      varMap["VariableID:30064771238"] = v;
    }
    {
      const v = figma.variables.createVariable("typography/font-weight/Medium", colMap["Brand"].id, "STRING");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "Medium ");
      varMap["VariableID:30064771239"] = v;
    }
    {
      const v = figma.variables.createVariable("typography/font-weight/Semi Bold", colMap["Brand"].id, "STRING");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "Semi Bold ");
      varMap["VariableID:30064771240"] = v;
    }
    {
      const v = figma.variables.createVariable("typography/font-weight/Bold", colMap["Brand"].id, "STRING");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], "Bold ");
      varMap["VariableID:30064771241"] = v;
    }
    {
      const v = figma.variables.createVariable("color/base/white", colMap["Brand"].id, "COLOR");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 1.0, g: 1.0, b: 1.0, a: 1.0 });
      varMap["VariableID:30064771254"] = v;
    }
    {
      const v = figma.variables.createVariable("color/base/black", colMap["Brand"].id, "COLOR");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771073/mode1"], { r: 0.0, g: 0.0, b: 0.0, a: 1.0 });
      varMap["VariableID:30064771256"] = v;
    }

    // --- Responsive ---
    {
      const v = figma.variables.createVariable("H1/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 60.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 48.0);
      varMap["VariableID:30064771190"] = v;
    }
    {
      const v = figma.variables.createVariable("H1/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 72.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 56.0);
      varMap["VariableID:30064771192"] = v;
    }
    {
      const v = figma.variables.createVariable("H1/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 64.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 64.0);
      varMap["VariableID:30064771193"] = v;
    }
    {
      const v = figma.variables.createVariable("H2/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 48.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 40.0);
      varMap["VariableID:30064771194"] = v;
    }
    {
      const v = figma.variables.createVariable("H2/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 56.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 48.0);
      varMap["VariableID:30064771195"] = v;
    }
    {
      const v = figma.variables.createVariable("H2/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 48.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 48.0);
      varMap["VariableID:30064771196"] = v;
    }
    {
      const v = figma.variables.createVariable("H3/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 40.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 32.0);
      varMap["VariableID:30064771197"] = v;
    }
    {
      const v = figma.variables.createVariable("H3/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 48.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 40.0);
      varMap["VariableID:30064771198"] = v;
    }
    {
      const v = figma.variables.createVariable("H3/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 32.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 32.0);
      varMap["VariableID:30064771199"] = v;
    }
    {
      const v = figma.variables.createVariable("H4/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 32.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 28.0);
      varMap["VariableID:30064771213"] = v;
    }
    {
      const v = figma.variables.createVariable("H4/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 40.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 32.0);
      varMap["VariableID:30064771215"] = v;
    }
    {
      const v = figma.variables.createVariable("H4/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 26.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 26.0);
      varMap["VariableID:30064771216"] = v;
    }
    {
      const v = figma.variables.createVariable("H5/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 24.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 24.0);
      varMap["VariableID:30064771217"] = v;
    }
    {
      const v = figma.variables.createVariable("H5/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 28.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 28.0);
      varMap["VariableID:30064771219"] = v;
    }
    {
      const v = figma.variables.createVariable("H5/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771220"] = v;
    }
    {
      const v = figma.variables.createVariable("H6/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771218"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph xsm/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 12.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 12.0);
      varMap["VariableID:30064771350"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph xsm/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 14.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 14.0);
      varMap["VariableID:30064771357"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph xsm/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771361"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph lg/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771353"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph lg/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 24.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 24.0);
      varMap["VariableID:30064771354"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph lg/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771358"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph md/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 16.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 16.0);
      varMap["VariableID:30064771352"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph md/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771355"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph md/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771359"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph sm/Font Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 14.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 14.0);
      varMap["VariableID:30064771351"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph sm/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 16.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 16.0);
      varMap["VariableID:30064771356"] = v;
    }
    {
      const v = figma.variables.createVariable("Paragraph sm/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771360"] = v;
    }
    {
      const v = figma.variables.createVariable("H6/Line Height", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 24.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 24.0);
      varMap["VariableID:30064771221"] = v;
    }
    {
      const v = figma.variables.createVariable("H6/Paragraph Spacing", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 20.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 20.0);
      varMap["VariableID:30064771222"] = v;
    }
    {
      const v = figma.variables.createVariable("Device Size", colMap["Responsive"].id, "FLOAT");
      v.description = "";
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode1"], 1440.0);
      v.setValueForMode(modeMap["VariableCollectionId:30064771188/mode30064771362"], 440.0);
      varMap["VariableID:30064771363"] = v;
    }

    // 3. Create Alias Variables (Aliases to Brand)
    {
      const v = figma.variables.createVariable("primary/50", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 50 - Ultra-light tint / highlight background";
      if (varMap["VariableID:30064771248"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771248"]));
      }
      varMap["VariableID:25769803780"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/100", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 100 - Badge / tag light background";
      if (varMap["VariableID:25769803957"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803957"]));
      }
      varMap["VariableID:25769803781"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/200", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 200 - Subtle border / focus ring tint";
      if (varMap["VariableID:25769803956"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803956"]));
      }
      varMap["VariableID:25769803782"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/300", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 300 - Accent border / secondary active element";
      if (varMap["VariableID:25769803955"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803955"]));
      }
      varMap["VariableID:25769803783"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/400", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 400 - Accent icon / dark mode interactive element";
      if (varMap["VariableID:25769803954"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803954"]));
      }
      varMap["VariableID:25769803784"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/default-fixed", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 500 - Base brand color / links";
      if (varMap["VariableID:25769803953"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803953"]));
      }
      varMap["VariableID:25769803785"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/600", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 600 - Main interactive / button background";
      if (varMap["VariableID:25769803952"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803952"]));
      }
      varMap["VariableID:25769803786"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/700", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 700 - Hover state for primary buttons";
      if (varMap["VariableID:25769803951"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803951"]));
      }
      varMap["VariableID:25769803787"] = v;
    }
    {
      const v = figma.variables.createVariable("primary/800", colMap["Alias"].id, "COLOR");
      v.description = "Primary Blue 800 - Active / pressed state for primary buttons";
      if (varMap["VariableID:25769803950"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803950"]));
      }
      varMap["VariableID:25769803788"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/50", colMap["Alias"].id, "COLOR");
      v.description = "Slate 50 - Main Canvas / App Background";
      if (varMap["VariableID:30064771250"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771250"]));
      }
      varMap["VariableID:25769803792"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/100", colMap["Alias"].id, "COLOR");
      v.description = "Slate 100 - Subdued surface / divider / table striping";
      if (varMap["VariableID:25769803948"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803948"]));
      }
      varMap["VariableID:25769803793"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/200", colMap["Alias"].id, "COLOR");
      v.description = "Slate 200 - Card borders / subtle strokes";
      if (varMap["VariableID:25769803947"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803947"]));
      }
      varMap["VariableID:25769803794"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/300", colMap["Alias"].id, "COLOR");
      v.description = "Slate 300 - Form input border / interactive stroke";
      if (varMap["VariableID:25769803946"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803946"]));
      }
      varMap["VariableID:25769803795"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/400", colMap["Alias"].id, "COLOR");
      v.description = "Slate 400 - Placeholder text / disabled states";
      if (varMap["VariableID:25769803945"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803945"]));
      }
      varMap["VariableID:25769803796"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/default", colMap["Alias"].id, "COLOR");
      v.description = "Slate 500 - Helper text / secondary metadata";
      if (varMap["VariableID:25769803944"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803944"]));
      }
      varMap["VariableID:25769803797"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/600", colMap["Alias"].id, "COLOR");
      v.description = "Slate 600 - Secondary body copy";
      if (varMap["VariableID:25769803943"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803943"]));
      }
      varMap["VariableID:25769803798"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/700", colMap["Alias"].id, "COLOR");
      v.description = "Slate 700 - Primary readable body text";
      if (varMap["VariableID:25769803942"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803942"]));
      }
      varMap["VariableID:25769803799"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/800", colMap["Alias"].id, "COLOR");
      v.description = "Slate 800 - Subsection headings / dark surface";
      if (varMap["VariableID:25769803941"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803941"]));
      }
      varMap["VariableID:25769803800"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/white", colMap["Alias"].id, "COLOR");
      v.description = "Slate 900 - High-contrast main headings / titles";
      if (varMap["VariableID:30064771254"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771254"]));
      }
      varMap["VariableID:30064771278"] = v;
    }
    {
      const v = figma.variables.createVariable("neutral/black", colMap["Alias"].id, "COLOR");
      v.description = "Slate 900 - High-contrast main headings / titles";
      if (varMap["VariableID:30064771256"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771256"]));
      }
      varMap["VariableID:30064771276"] = v;
    }
    {
      const v = figma.variables.createVariable("success/50", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:30064771249"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771249"]));
      }
      varMap["VariableID:25769803803"] = v;
    }
    {
      const v = figma.variables.createVariable("success/100", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803939"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803939"]));
      }
      varMap["VariableID:30064771267"] = v;
    }
    {
      const v = figma.variables.createVariable("success/200", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803938"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803938"]));
      }
      varMap["VariableID:30064771268"] = v;
    }
    {
      const v = figma.variables.createVariable("success/300", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803937"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803937"]));
      }
      varMap["VariableID:30064771269"] = v;
    }
    {
      const v = figma.variables.createVariable("success/400", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803936"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803936"]));
      }
      varMap["VariableID:30064771270"] = v;
    }
    {
      const v = figma.variables.createVariable("success/default", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803935"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803935"]));
      }
      varMap["VariableID:30064771271"] = v;
    }
    {
      const v = figma.variables.createVariable("success/600", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803934"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803934"]));
      }
      varMap["VariableID:30064771272"] = v;
    }
    {
      const v = figma.variables.createVariable("success/700", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803933"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803933"]));
      }
      varMap["VariableID:30064771273"] = v;
    }
    {
      const v = figma.variables.createVariable("success/800", colMap["Alias"].id, "COLOR");
      v.description = "Success main - In-stock, payment success, completed status";
      if (varMap["VariableID:25769803932"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803932"]));
      }
      varMap["VariableID:30064771274"] = v;
    }
    {
      const v = figma.variables.createVariable("error/50", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:30064771252"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771252"]));
      }
      varMap["VariableID:25769803806"] = v;
    }
    {
      const v = figma.variables.createVariable("error/100", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803921"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803921"]));
      }
      varMap["VariableID:30064771258"] = v;
    }
    {
      const v = figma.variables.createVariable("error/200", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803920"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803920"]));
      }
      varMap["VariableID:30064771259"] = v;
    }
    {
      const v = figma.variables.createVariable("error/300", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803919"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803919"]));
      }
      varMap["VariableID:30064771260"] = v;
    }
    {
      const v = figma.variables.createVariable("error/400", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803918"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803918"]));
      }
      varMap["VariableID:30064771261"] = v;
    }
    {
      const v = figma.variables.createVariable("error/default", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803917"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803917"]));
      }
      varMap["VariableID:30064771262"] = v;
    }
    {
      const v = figma.variables.createVariable("error/600", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803916"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803916"]));
      }
      varMap["VariableID:30064771263"] = v;
    }
    {
      const v = figma.variables.createVariable("error/700", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803915"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803915"]));
      }
      varMap["VariableID:30064771264"] = v;
    }
    {
      const v = figma.variables.createVariable("error/800", colMap["Alias"].id, "COLOR");
      v.description = "Warning main - Low stock warning, pending status";
      if (varMap["VariableID:25769803914"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803914"]));
      }
      varMap["VariableID:30064771265"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/50", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:30064771247"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771247"]));
      }
      varMap["VariableID:25769803809"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/100", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803930"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803930"]));
      }
      varMap["VariableID:30064771298"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/200", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803929"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803929"]));
      }
      varMap["VariableID:30064771297"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/300", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803928"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803928"]));
      }
      varMap["VariableID:30064771296"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/400", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803927"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803927"]));
      }
      varMap["VariableID:30064771295"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/default", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803926"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803926"]));
      }
      varMap["VariableID:30064771294"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/600", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803925"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803925"]));
      }
      varMap["VariableID:30064771293"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/700", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803924"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803924"]));
      }
      varMap["VariableID:30064771292"] = v;
    }
    {
      const v = figma.variables.createVariable("warning/800", colMap["Alias"].id, "COLOR");
      v.description = "Danger main - Out of stock, error, discount badge, cancellation";
      if (varMap["VariableID:25769803923"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803923"]));
      }
      varMap["VariableID:30064771291"] = v;
    }
    {
      const v = figma.variables.createVariable("information/50", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:30064771248"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771248"]));
      }
      varMap["VariableID:25769803812"] = v;
    }
    {
      const v = figma.variables.createVariable("information/100", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803957"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803957"]));
      }
      varMap["VariableID:30064771279"] = v;
    }
    {
      const v = figma.variables.createVariable("information/200", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803956"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803956"]));
      }
      varMap["VariableID:30064771280"] = v;
    }
    {
      const v = figma.variables.createVariable("information/300", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803955"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803955"]));
      }
      varMap["VariableID:30064771285"] = v;
    }
    {
      const v = figma.variables.createVariable("information/400", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803954"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803954"]));
      }
      varMap["VariableID:30064771284"] = v;
    }
    {
      const v = figma.variables.createVariable("information/default", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803953"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803953"]));
      }
      varMap["VariableID:30064771283"] = v;
    }
    {
      const v = figma.variables.createVariable("information/600", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803952"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803952"]));
      }
      varMap["VariableID:30064771281"] = v;
    }
    {
      const v = figma.variables.createVariable("information/700", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803951"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803951"]));
      }
      varMap["VariableID:30064771282"] = v;
    }
    {
      const v = figma.variables.createVariable("information/800", colMap["Alias"].id, "COLOR");
      v.description = "Info main - General notifications, tips, shipping updates";
      if (varMap["VariableID:25769803950"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803950"]));
      }
      varMap["VariableID:30064771288"] = v;
    }
    {
      const v = figma.variables.createVariable("border-width/none", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771224"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771224"]));
      }
      varMap["VariableID:30064771300"] = v;
    }
    {
      const v = figma.variables.createVariable("border-width/sm", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771243"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771243"]));
      }
      varMap["VariableID:30064771303"] = v;
    }
    {
      const v = figma.variables.createVariable("border-width/md", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771242"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771242"]));
      }
      varMap["VariableID:30064771302"] = v;
    }
    {
      const v = figma.variables.createVariable("border-width/lg", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771231"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771231"]));
      }
      varMap["VariableID:30064771301"] = v;
    }
    {
      const v = figma.variables.createVariable("border-radius/none", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771224"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771224"]));
      }
      varMap["VariableID:30064771304"] = v;
    }
    {
      const v = figma.variables.createVariable("border-radius/sm", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771242"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771242"]));
      }
      varMap["VariableID:30064771310"] = v;
    }
    {
      const v = figma.variables.createVariable("border-radius/md", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771231"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771231"]));
      }
      varMap["VariableID:30064771308"] = v;
    }
    {
      const v = figma.variables.createVariable("border-radius/lg", colMap["Alias"].id, "FLOAT");
      v.description = "";
      if (varMap["VariableID:30064771226"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771074/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771226"]));
      }
      varMap["VariableID:30064771309"] = v;
    }

    // 4. Create Mapped Variables (Aliases to Alias with Light & Dark modes)
    {
      const v = figma.variables.createVariable("Text/headings", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803798"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803798"]));
      }
      if (varMap["VariableID:25769803792"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803792"]));
      }
      varMap["VariableID:30064771311"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/default", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803799"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803799"]));
      }
      if (varMap["VariableID:25769803793"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803793"]));
      }
      varMap["VariableID:30064771325"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/body", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803799"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803799"]));
      }
      if (varMap["VariableID:25769803793"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803793"]));
      }
      varMap["VariableID:30064771312"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      varMap["VariableID:30064771313"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      varMap["VariableID:30064771326"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/action-hover", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803786"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803786"]));
      }
      if (varMap["VariableID:25769803784"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803784"]));
      }
      varMap["VariableID:30064771314"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/action-hover", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803786"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803786"]));
      }
      if (varMap["VariableID:25769803784"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803784"]));
      }
      varMap["VariableID:30064771327"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/disabled", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803796"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803796"]));
      }
      if (varMap["VariableID:25769803799"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803799"]));
      }
      varMap["VariableID:30064771315"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/disabled", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803796"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803796"]));
      }
      if (varMap["VariableID:25769803799"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803799"]));
      }
      varMap["VariableID:30064771328"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/information", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771283"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771283"]));
      }
      if (varMap["VariableID:30064771284"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771284"]));
      }
      varMap["VariableID:30064771316"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/information", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771283"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771283"]));
      }
      if (varMap["VariableID:30064771284"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771284"]));
      }
      varMap["VariableID:30064771329"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/error", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771262"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771262"]));
      }
      if (varMap["VariableID:25769803918"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803918"]));
      }
      varMap["VariableID:30064771317"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/error", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771262"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771262"]));
      }
      if (varMap["VariableID:30064771261"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771261"]));
      }
      varMap["VariableID:30064771321"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/warning", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771294"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771294"]));
      }
      if (varMap["VariableID:30064771295"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771295"]));
      }
      varMap["VariableID:30064771318"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/warning", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771294"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771294"]));
      }
      if (varMap["VariableID:30064771295"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771295"]));
      }
      varMap["VariableID:30064771322"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/succes", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771271"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771271"]));
      }
      if (varMap["VariableID:30064771270"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771270"]));
      }
      varMap["VariableID:30064771319"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/succes", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771271"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771271"]));
      }
      if (varMap["VariableID:30064771270"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771270"]));
      }
      varMap["VariableID:30064771323"] = v;
    }
    {
      const v = figma.variables.createVariable("Text/on-action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771278"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771278"]));
      }
      if (varMap["VariableID:30064771276"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771276"]));
      }
      varMap["VariableID:30064771320"] = v;
    }
    {
      const v = figma.variables.createVariable("Icons/on-action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771278"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771278"]));
      }
      if (varMap["VariableID:30064771276"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771276"]));
      }
      varMap["VariableID:30064771324"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/page", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771278"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771278"]));
      }
      if (varMap["VariableID:30064771276"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771276"]));
      }
      varMap["VariableID:30064771330"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/default", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771278"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771278"]));
      }
      if (varMap["VariableID:30064771276"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771276"]));
      }
      varMap["VariableID:30064771331"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      varMap["VariableID:30064771332"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/action-hover", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803786"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803786"]));
      }
      if (varMap["VariableID:25769803784"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803784"]));
      }
      varMap["VariableID:30064771333"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/succes", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803803"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803803"]));
      }
      if (varMap["VariableID:30064771274"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771274"]));
      }
      varMap["VariableID:30064771334"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/warning", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803809"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803809"]));
      }
      if (varMap["VariableID:30064771291"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771291"]));
      }
      varMap["VariableID:30064771335"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/information", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803812"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803812"]));
      }
      if (varMap["VariableID:30064771288"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771288"]));
      }
      varMap["VariableID:30064771336"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/error", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803806"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803806"]));
      }
      if (varMap["VariableID:25769803800"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803800"]));
      }
      varMap["VariableID:30064771337"] = v;
    }
    {
      const v = figma.variables.createVariable("Surface/disabled", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803793"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803793"]));
      }
      if (varMap["VariableID:25769803799"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803799"]));
      }
      varMap["VariableID:30064771339"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/default", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771278"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771278"]));
      }
      if (varMap["VariableID:30064771276"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771276"]));
      }
      varMap["VariableID:30064771338"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/succes", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771268"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771268"]));
      }
      if (varMap["VariableID:30064771272"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771272"]));
      }
      varMap["VariableID:30064771340"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/warning", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771297"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771297"]));
      }
      if (varMap["VariableID:30064771293"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771293"]));
      }
      varMap["VariableID:30064771341"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/information", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:30064771280"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:30064771280"]));
      }
      if (varMap["VariableID:30064771281"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:30064771281"]));
      }
      varMap["VariableID:30064771342"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/error", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803920"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803920"]));
      }
      if (varMap["VariableID:25769803916"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803916"]));
      }
      varMap["VariableID:30064771343"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/action", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      varMap["VariableID:30064771344"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/action-hover", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803786"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803786"]));
      }
      if (varMap["VariableID:25769803784"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803784"]));
      }
      varMap["VariableID:30064771345"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/focus", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      if (varMap["VariableID:25769803785"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803785"]));
      }
      varMap["VariableID:30064771346"] = v;
    }
    {
      const v = figma.variables.createVariable("Borders/disabled", colMap["Mapped"].id, "COLOR");
      v.description = "";
      if (varMap["VariableID:25769803795"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode1"], figma.variables.createVariableAlias(varMap["VariableID:25769803795"]));
      }
      if (varMap["VariableID:25769803798"]) {
        v.setValueForMode(modeMap["VariableCollectionId:30064771075/mode30064771349"], figma.variables.createVariableAlias(varMap["VariableID:25769803798"]));
      }
      varMap["VariableID:30064771347"] = v;
    }

    figma.notify("✅ Berhasil mengimpor 199 variabel (Brand, Alias, Mapped, Responsive) ke Figma!");
  } catch (err) {
    figma.notify("❌ Terjadi kesalahan: " + err.message, { error: true });
    console.error(err);
  } finally {
    figma.closePlugin();
  }
})();