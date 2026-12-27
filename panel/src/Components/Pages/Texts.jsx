import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Stack,
  Grid,
  TextField,
  Typography,
  Snackbar,
  CircularProgress,
  Tab,
  Tabs,
} from '@mui/material';
import PanelCard from '../ui/PanelCard';
import { shellColors } from '../../theme';
import { Context } from '../Context';
import { useAppBarActions } from '../AppBarActionsContext';
import { panelButtonPrimary } from '../ui/panelButtons';
import axios from 'axios';

function listItems(doc, key = 'items') {
  const list = doc?.[key];
  return Array.isArray(list) ? list : [];
}

function mergeTextDrafts(prev, drafts) {
  const next = [...prev];
  const apply = (index, patch) => {
    if (patch == null || !prev[index]) return;
    const cleaned = { ...patch };
    ['items', 'items2', 'items3'].forEach((key) => {
      if (cleaned[key] === undefined) delete cleaned[key];
    });
    next[index] = { ...prev[index], ...cleaned };
  };

  apply(0, drafts.main);
  apply(1, drafts.services);
  apply(2, drafts.services2);
  apply(3, drafts.services3);
  apply(4, drafts.training);
  apply(5, drafts.training2);
  apply(6, drafts.inter);
  apply(7, drafts.coach);
  apply(8, drafts.about);
  apply(9, drafts.about2);
  apply(10, drafts.about3);
  apply(11, drafts.about4);

  return next;
}

const TEXT_TABS = [
  { id: 0, label: 'Αρχική' },
  { id: 1, label: 'Σχετικά με εμάς' },
  { id: 2, label: 'Λειτουργική Αποκατάσταση' },
  { id: 3, label: 'Εκπαίδευση' },
  { id: 4, label: 'Διαμόρφωση Χώρου' },
  { id: 5, label: 'Συμβουλευτική' },
];

const TitleBox = ({ title, text, func, setFunc, index, itemsKey = 'items' }) => {
  const row = func?.[itemsKey]?.[index];

  const handleChange = (e, tag) => {
    const val = e.target.value;
    setFunc((prev) => {
      const arr = [...(prev?.[itemsKey] ?? [])];
      const entry = { ...(arr[index] ?? { title: '', text: '' }) };
      if (tag === 'title') entry.title = val;
      else if (tag === 'text') entry.text = val;
      arr[index] = entry;
      return { ...prev, [itemsKey]: arr };
    });
  };

  return(
    <Stack
      spacing={1}      
    >
      <TextField
        onChange={(e)=>handleChange(e, 'title')}
        value={row?.title ?? title ?? ''}
        sx={{
          "& .MuiInputBase-root": {
            color: "#231F20",
            bgcolor: '#f5f5f5',
            borderRadius: 2,
            border: 'none',
            fontWeight: 'bold'
          }  
        }}
      />   
      <TextField
        onChange={(e)=>handleChange(e, 'text')}
        value={row?.text ?? text ?? ''}
        multiline
        sx={{
          "& .MuiInputBase-root": {
            color: "#231F20",
            bgcolor: '#f5f5f5', 
            borderRadius: 3           
          }          
        }}
      />   
    </Stack>     
  );
}

const PLACE_FIELD_KEYS = ['placeText', 'placeText2', 'placeText3'];

const PlaceBox = ({ text, func, setFunc, tag }) => {
  const fieldKey = PLACE_FIELD_KEYS[tag] ?? 'placeText';
  const fieldValue = func?.[fieldKey] ?? text ?? '';

  const handleChange = (e) => {
    const val = e.target.value;
    if (val === '') return;
    setFunc((prev) => ({ ...prev, [fieldKey]: val }));
  };

  return(
    <TextField
      onChange={handleChange}
      value={fieldValue}
      multiline
      fullWidth
      sx={{
        "& .MuiInputBase-root": {
          color: "#231F20",
          bgcolor: '#f5f5f5',
          borderRadius: 3,
          padding: 3
        }        
      }}
    />
  );
}

const TextBox = ({ text, func, index, setFunc, itemsKey = 'items' }) => {
  const row = func?.[itemsKey]?.[index];

  const handleChange = (e) => {
    const val = e.target.value;
    setFunc((prev) => {
      const arr = [...(prev?.[itemsKey] ?? [])];
      const entry = { ...(arr[index] ?? { title: '', text: '' }), text: val };
      arr[index] = entry;
      return { ...prev, [itemsKey]: arr };
    });
  };

  return(
    <Stack>                        
      <TextField
        onChange={handleChange}
        value={row?.text ?? text ?? ''}
        multiline
        sx={{
          "& .MuiInputBase-root": {
            color: "#231F20",
            bgcolor: '#f5f5f5',
            borderRadius: 3
          }         
        }}
      />   
    </Stack>     
  );
}

const Texts = () => {
  const { allTexts, setAllTexts } = useContext(Context);
  const { setAppBarActions } = useAppBarActions();
  const [stage, setStage] = useState(0);
  const [loading, setLoading] = useState(true);

  const [main, setMain] = useState(null);
  const [about, setAbout] = useState(null);
  const [about2, setAbout2] = useState(null);
  const [about3, setAbout3] = useState(null);
  const [about4, setAbout4] = useState(null);
  const [services, setServices] = useState(null);
  const [services2, setServices2] = useState(null);
  const [services3, setServices3] = useState(null);
  const [training, setTraining] = useState(null);
  const [training2, setTraining2] = useState(null);
  const [inter, setInter] = useState(null);
  const [coach, setCoach] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarText, setSnackbarText] = useState('');

  useEffect(() => {   
    if(allTexts.length > 0){
      setMain({
        items: listItems(allTexts[0]),
      });
      setAbout({
        placeText: allTexts[8].placeText,
        placeText2: allTexts[8].placeText2,
        placeText3: allTexts[8].placeText3,
        items: listItems(allTexts[8]),
      });
      setAbout2({
        placeText: allTexts[9].placeText,
        items: listItems(allTexts[9]),
      });
      setAbout3({
        placeText: allTexts[10].placeText
      });
      setAbout4({
        placeText: allTexts[11].placeText
      });
      setServices({
        placeText: allTexts[1].placeText,
        items: listItems(allTexts[1]),
      });
      setServices2({
        items: listItems(allTexts[2]),
      });
      setServices3({
        placeText: allTexts[3].placeText,
        items: listItems(allTexts[3]),
        items2: listItems(allTexts[3], 'items2'),
      });
      setTraining({
        items: listItems(allTexts[4]),
      });
      setTraining2({
        items: listItems(allTexts[5]),
        items2: listItems(allTexts[5], 'items2'),
        items3: listItems(allTexts[5], 'items3'),
      });
      setInter({
        placeText: allTexts[6].placeText,
        items: listItems(allTexts[6]),
        items2: listItems(allTexts[6], 'items2'),
      });
      setCoach({
        placeText: allTexts[7].placeText,
        items: listItems(allTexts[7]),
      });
      
      setLoading(false);
    }else{
      setLoading(true)
    }
  }, [allTexts])

  const handleSave = useCallback(() => {
    setAllTexts((prev) => {
      const next = mergeTextDrafts(prev, {
        main,
        about,
        about2,
        about3,
        about4,
        services,
        services2,
        services3,
        training,
        training2,
        inter,
        coach,
      });
      axios.post(`${process.env.REACT_APP_BACKEND}/submit-texts`, { texts: next });
      return next;
    });
    setSnackbarText('Οι αλλαγές αποθηκεύτηκαν!');
    setSnackbarOpen(true);
  }, [
    about,
    about2,
    about3,
    about4,
    coach,
    inter,
    main,
    services,
    services2,
    services3,
    setAllTexts,
    training,
    training2,
  ]);

  useEffect(() => {
    if (loading || allTexts.length === 0) {
      setAppBarActions(null);
      return undefined;
    }

    setAppBarActions(
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
        <Tabs
          value={stage}
          onChange={(_, value) => setStage(value)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            flex: 1,
            minHeight: 40,
            minWidth: 0,
            '& .MuiTabs-indicator': { bgcolor: shellColors[900] },
            '& .MuiTab-root': {
              textTransform: 'none',
              minHeight: 40,
              fontSize: '0.875rem',
              fontWeight: 500,
              color: shellColors[500],
              '&.Mui-selected': { color: shellColors[900] },
            },
          }}
        >
          {TEXT_TABS.map((tab) => (
            <Tab key={tab.id} label={tab.label} value={tab.id} />
          ))}
        </Tabs>
        <Button size="small" onClick={handleSave} sx={{ ...panelButtonPrimary, flexShrink: 0 }}>
          Αποθήκευση
        </Button>
      </Box>,
    );

    return () => setAppBarActions(null);
  }, [allTexts.length, handleSave, loading, setAppBarActions, stage]);

  if (loading || allTexts.length === 0) {
    return (
      <Stack spacing={2} alignItems="center" justifyContent="center" sx={{ py: 8 }}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          Φόρτωση κειμένων…
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <PanelCard>
    <Box sx={{ width: '100%' }}>      
      <Snackbar
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          autoHideDuration={3000}
          open={snackbarOpen}
          onClose={()=>setSnackbarOpen(false)}
          message={snackbarText}        
      />
      <Stack
        spacing={5}        
        sx={{
          width: '100%',
          maxWidth: 1200
        }}
      >      
        {stage === 0 && (         
            <Grid container
              columnSpacing={1}
              rowSpacing={1}                 
            > 
              {listItems(allTexts[0]).map((text, index) => {               
                return(
                  <Grid item
                    size={{
                      xxs: 12,
                      md: 6
                    }}
                    sx={{
                      bgcolor: 'white',
                      padding: 2,
                      borderRadius: 3,  
                    }}
                  >
                    <TitleBox 
                      title={text.title}
                      text={text.text}
                      func={main}
                      setFunc={setMain}
                      index={index}
                    />
                  </Grid>
                );
              })}          
            </Grid>                  
        )}
        {stage === 1 && (
          <Stack spacing={10}>       
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Για άτομα με αναπηρία
                </Typography>
                <PlaceBox text={allTexts[8].placeText} func={about} tag={0} setFunc={setAbout}/>
                <PlaceBox text={allTexts[8].placeText2} func={about} tag={1} setFunc={setAbout}/>            
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}               
                >
                  {listItems(allTexts[8]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}            
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,           
                        }}           
                      >
                        <TextBox
                          title={text.title}
                          text={text.text}
                          func={about}
                          index={index}
                          setFunc={setAbout}
                        />
                      </Grid>
                    );
                  })}          
                </Grid>          
                <PlaceBox text={allTexts[8].placeText3} func={about} tag={2} setFunc={setAbout}/>    
              </Stack>                       
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Για οικογένειες
                </Typography>       
                <PlaceBox text={allTexts[9].placeText} func={about2} tag={0} setFunc={setAbout2}/>    
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >              
                  {listItems(allTexts[9]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}        
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,           
                        }}        
                      >
                        <TextBox text={text.text} setFunc={setAbout2} func={about2} index={index}/>
                      </Grid>
                    );
                  })}          
                </Grid>          
              </Stack>            
            <Box
              sx={{               
                borderRadius: 2
              }}
            >
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Για αλληλεπίδραση με την κοινωνία
                </Typography>
                <PlaceBox text={allTexts[10].placeText} func={about3} tag={0} setFunc={setAbout3}/>               
              </Stack>              
            </Box>
            <Box
              sx={{               
                borderRadius: 2
              }}
            >
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Ως εργαλείο ενδυνάμωσης
                </Typography>
                <PlaceBox text={allTexts[11].placeText} func={about4} tag={0} setFunc={setAbout4}/>               
              </Stack>
            </Box>
          </Stack>
        )}
        {stage === 2 && (
          <Stack spacing={10}>
            <Box
              sx={{               
                borderRadius: 2
              }}
            >
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Βασικές Έννοιες
                </Typography>
                <PlaceBox text={allTexts[1].placeText} func={services} tag={0} setFunc={setServices}/>
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[1]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}     
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}             
                      >
                        <TextBox text={text.text} func={services} index={index} setFunc={setServices}/>
                      </Grid>
                    );
                  })}          
                </Grid>          
              </Stack>
            </Box>
            <Box
              sx={{               
                borderRadius: 2
              }}
            >
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Μοντέλα Αποκατάστασης
                </Typography>       
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >              
                  {listItems(allTexts[2]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}     
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                 
                      >
                        <TitleBox title={text.title} text={text.text} func={services2} index={index} setFunc={setServices2}/>
                      </Grid>
                    );
                  })}          
                </Grid>          
              </Stack>
            </Box>
            <Box
              sx={{              
                borderRadius: 2
              }}
            >
              <Stack spacing={6}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Η GS Wheelchairs και ο ρόλος της
                </Typography>
                <PlaceBox text={allTexts[3].placeText} func={services3} tag={0} setFunc={setServices3}/>
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[3]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}    
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                 
                      >
                        <TextBox text={text.text} func={services3} index={index} setFunc={setServices3}/>
                      </Grid>
                    );
                  })}          
                </Grid>  
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[3], 'items2').map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}      
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                 
                      >
                        <TextBox text={text.text} func={services3} index={index} setFunc={setServices3} itemsKey="items2" />
                      </Grid>
                    );
                  })}          
                </Grid>             
              </Stack>
            </Box>
          </Stack>
        )}
        {stage === 3 && (
          <Stack spacing={5}>
            <Box
              sx={{                
                borderRadius: 2
              }}
            >
              <Stack spacing={2}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Βασικές Αρχές
                </Typography>               
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[4]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                            
                      >
                        <TitleBox title={text.title} text={text.text} func={training} index={index} setFunc={setTraining}/>
                      </Grid>
                    );
                  })}          
                </Grid>          
              </Stack>
            </Box>
            <Box
              sx={{                     
                borderRadius: 2
              }}
            >
              <Stack spacing={5}>
                <Typography
                  fontSize={22}
                  fontWeight={'bold'}
                  textAlign={'center'}
                >
                  Προσαρμογή Αμαξιδίου
                </Typography>       
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[5]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                                               
                      >
                        <TitleBox title={text.title} text={text.text} func={training2} index={index} setFunc={setTraining2} />
                      </Grid>
                    );
                  })}          
                </Grid>          
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >
                  {listItems(allTexts[5], 'items2').map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                                               
                      >
                        <TitleBox title={text.title} text={text.text} func={training2} index={index} setFunc={setTraining2} itemsKey="items2" />
                      </Grid>
                    );
                  })}          
                </Grid>   
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}
                >    
                  {listItems(allTexts[5], 'items3').map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}                                               
                      >
                        <TitleBox title={text.title} text={text.text} func={training2} index={index} setFunc={setTraining2} itemsKey="items3" />
                      </Grid>
                    );
                  })}          
                </Grid>                 
              </Stack>
            </Box>
          </Stack>
        )}
        {stage === 4 && (
          <Stack spacing={5}>
            <Box
              sx={{                    
                borderRadius: 2
              }}
            >
              <Stack spacing={5}>                     
                <PlaceBox text={allTexts[6].placeText} func={inter} tag={0} setFunc={setInter}/>
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}               
                >
                  {listItems(allTexts[6]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}     
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}             
                      >
                        <TitleBox title={text.title} text={text.text} func={inter} index={index} setFunc={setInter}/>
                      </Grid>
                    );
                  })}          
                </Grid>
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}               
                >           
                  {listItems(allTexts[6], 'items2').map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}     
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}             
                      >
                        <TitleBox title={text.title} text={text.text} func={inter} index={index} setFunc={setInter} itemsKey="items2" />
                      </Grid>
                    );
                  })}          
                </Grid>
              </Stack>
            </Box>
          </Stack>
        )}
        {stage === 5 && (
          <Stack spacing={5}>
            <Box
              sx={{                       
                borderRadius: 2
              }}
            >
              <Stack spacing={5}>                     
                <PlaceBox text={allTexts[7].placeText} func={coach} tag={0} setFunc={setCoach}/>
                <Grid container
                  columnSpacing={1}
                  rowSpacing={1}               
                >           
                  {listItems(allTexts[7]).map((text, index) => {
                    return(
                      <Grid item
                        size={{
                          xxs: 12,
                          md: 6
                        }}     
                        sx={{
                          bgcolor: 'white',
                          padding: 2,
                          borderRadius: 3,  
                        }}             
                      >
                        <TextBox text={text.text} func={coach} index={index} setFunc={setCoach}/>
                      </Grid>
                    );
                  })}          
                </Grid>          
              </Stack>
            </Box>
          </Stack>
        )}        
      </Stack>
    </Box>
      </PanelCard>
    </Stack>
  );
};

export default Texts;