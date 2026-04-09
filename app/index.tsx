import React, {createContext, useContext, useState, useRef, useEffect, useMemo, useCallback, useLayoutEffect} from 'react';
import {useWindowDimensions, Button, Modal, Keyboard, Text, TextInput, View, Image, StyleSheet} from 'react-native';
import Logo from '../assets/images/Lin\'s.svg';
import Pointer from '../assets/images/locpointer.svg';
import Arrow from '../assets/images/storearrow.svg';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {Easing, useAnimatedStyle, withSpring} from 'react-native-reanimated';
import { MotiView, useDynamicAnimation } from 'moti';
import LabelInput from '../components/labeledInput';
import { MotiPressable, useMotiPressable } from 'moti/interactions'
import { motifySvg } from 'moti/svg'
import { Svg } from 'react-native-svg'
import {GestureHandlerRootView, GestureDetector, Gesture, TouchableOpacity, TouchableHighlight, TouchableWithoutFeedback, Pressable, FlatList} from 'react-native-gesture-handler';
import { ApolloProvider, useMutation, useLazyQuery } from '@apollo/client/react';
import { AuthProvider, useAuth } from '../components/authContext';
import client from './apolloClient';
import { gql } from '@apollo/client'; 
import * as SecureStore from 'expo-secure-store';
import { LinearGradient } from 'expo-linear-gradient';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';


const DATA = [
    {
      id: 1,
      address: '150 N Main St.',
      store: 'Cedar City, UT',
      zip: 84720,
    },
    {
      id: 2,
      address: '2928 East Mall Drive',
      store: 'St. George, UT',
      zip: 84770,
    },
    {
      id: 3,
      address: '1930 W Sunset Blvd',
      store: 'St. George, UT',
      zip: 84770,
    },
    {
      id: 4,
      address: '1120 State St',
      store: 'Hurricane, UT',
      zip: 84737,
    },
    {
      id: 5,
      address: '350 S Moapa Valley Blvd.',
      store: 'Overton, NV',
      zip: 89040,
    },
    {
      id: 6,
      address: '760 West Price River Drive',
      store: 'Price, UT',
      zip: 84501,
    },
    {
      id: 7,
      address: '250 South Main Street',
      store: 'Richfield, UT',
      zip: 84701,
    },
  ];

const MotiVG = motifySvg(Arrow)()
const CityContext = createContext(() => {});
const AddrContext = createContext(null);

const AddrProvider = ({children}) => {
  const [addr, setAddr] = useState(null);
  
  const changeAddr = (add) => {
    setAddr(add);
  }
  return (
    <AddrContext.Provider value={{addr,changeAddr}}>
      {children}
    </AddrContext.Provider>
    )
}
  
  const CityProvider = ({children}) => {
    const [city, setCity] = useState(null);
    
    const sendCity = (rd) => {
      setCity(rd);
    }
    return (
      <CityContext.Provider value={{sendCity,city}}>
        {children}
      </CityContext.Provider>
      )
  }


const MenuButton = ({data, passUp}) => {
  const {height, width} = useWindowDimensions();
  const [expanded, setExpanded] = useState(false);
  const onPress = () => {
    setExpanded(!expanded)
    Keyboard.dismiss()
  }
  return (
    <MotiPressable onPress={onPress}>
      <MenuArrow press_state={expanded}/>
      <Text style={{color: 'white', fontWeight: 'bold', fontSize:  16, textDecorationLine: 'underline', alignSelf: 'flex-start', left: 10}}>Store</Text>
      <Pointer width={20} height={20} style={styles.pointer}/>
      <MenuPanel press_state={expanded} data={data} passUp={passUp}/>
    </MotiPressable>
  )
}

const MenuArrow = ({press_state}) => {
  const centerX = 1;
  const centerY = 1.3;
  
  return <MotiVG animate={{
        transform: press_state ? [
          { translateX: -centerX },
          { translateY: -centerY },
          { rotate: '180deg' },
          { translateX: centerX },
          { translateY: centerY }
        ] : [
          { translateX: -centerX },
          { translateY: -centerY },
          { rotate: '0deg' },
          { translateX: centerX },
          { translateY: centerY }
        ],
      }} 
      transition={{
        type: 'timing',
        duration: 200,
      }}
      height={10} 
      width={10} 
      style={styles.menu_arrow} />
}

const MenuPanel = ({press_state, data, passUp}) => {
  const {height, width} = useWindowDimensions();
  const [current, setCurrent] = useState(null);
  const [unavailable, setUnavail] = useState(null);
  const {sendCity} = useContext(CityContext);
  const {changeAddr} = useContext(AddrContext);
  
  const uniqueData = data.filter(
  (item, index, self) =>
    self.findIndex(i => i.store === item.store) === index
);
  const flatListRef = useRef(null);
  const inputRef = useRef(null);
  const clearInput = () => {
    inputRef.current.clear()
  };
  const clearCurrent = () => {
    setCurrent(null)
  };
  
  const scrollTo = (curr, uniqueData) => {
    const selArr = curr !== '' && uniqueData.filter((i) => i.store.includes(curr))
    const selObj = selArr.length > 0 && selArr.reduce((acc,item) => acc.store.indexOf(curr) < item.store.indexOf(curr) ? acc : item);
    selObj && curr && flatListRef.current.scrollToIndex({index: uniqueData.indexOf(selObj)});
    selObj && curr ? setCurrent(selObj) : setCurrent(null);
  };
  useEffect(() => {
    unavailable ? setTimeout(() => {
      setUnavail(null);
    }, 1200) : null
  }, [unavailable])
  
  return (
      <MotiPressable style={[styles.menu_panel, ]}>
      <MotiView animate={{ height: press_state ? 60 : 0 }} transition={{type: 'timing',}} style={{marginLeft:10,}}>
      <StoreList flr={flatListRef} data={uniqueData} unfilteredData={data} passUp={passUp} current={current} clear={clearInput} clearCurrent={clearCurrent}/>
      <TextInput ref={inputRef} onChangeText={(curr) => scrollTo(curr,uniqueData)} onSubmitEditing={(e) => {current && sendCity([current]); current && changeAddr(current.address); current && clearInput(); !current ? (setUnavail(true), clearInput()) : setUnavail(null);}} style={[styles.store_search, {width: width*.30,}]} placeholder={unavailable ? "not available" : "type your city"} placeholderTextColor={unavailable ? "#ff1414b4" : "#C0C0C0"} autoCapitalize={"words"}/>
      </MotiView>
      </MotiPressable>
    )
}


const StoreList = ({flr, data, unfilteredData, passUp, current, clear, clearCurrent}) => {
  const [ID, setID] = useState(0);
  const ITEM_WIDTH = 100;
  const SEP_COMP = 20;
  
  useEffect(() => {
    current ? setID(0) : null;
  },[current]);
  
  const group = unfilteredData.reduce((acc,item) => {
    const key = item.store;
    if(!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc
  },{})
  
  
  const {sendCity} = useContext(CityContext);
  const {changeAddr} = useContext(AddrContext);
  
  
  const pressHandler = (item) => {
    setID(item.id);
    sendCity(group[item.store])
    group[item.store].length < 2 ? changeAddr(item.address) : changeAddr(null);
    passUp();
    clear();
    clearCurrent();
  }
  
  
  const Render =  ({item,index,separators}) => {
        return(
          <Pressable onPress={() => {pressHandler(item)}} style={{borderWidth:1, borderColor: 'white', borderRadius: 20, height: 30, width: ITEM_WIDTH, padding: 4,}}>
            <Text style={[{color: current?.store === item.store || item.id === ID ? 'black' : 'white', textAlign: 'center',},]}>{item.store}</Text>
          </Pressable>
          )
        }
  return (
    <FlatList
      horizontal
      ref={flr}
      data={data}
      extraData={ID}
      keyExtractor={item => item.id.toString()}
      contentContainerStyle={styles.store_list}
      renderItem={Render}
      ItemSeparatorComponent={<View style={{width: SEP_COMP}}/>}
      ListFooterComponent={<View style={{width: 120}}/>}
      getItemLayout={(data, index) => ({length: ITEM_WIDTH + SEP_COMP, offset: (ITEM_WIDTH + SEP_COMP) * index, index})}
    />
  )    
}

const YourAddr = () => {
  const {width, height} = useWindowDimensions()
  const {addr} = useContext(AddrContext);
  const {city} = useContext(CityContext);
  return (
    <>
    <Text style={{color:'white', position: 'absolute', top: height*.12, right: width*.02,}}>{addr}</Text>
    {city && city.length > 1 ? <Text style={{position: 'absolute', color:'white', top: height*.14, right: width*.02,}}>{city[0].store}</Text> : city && city.map((c) => <Text style={{position: 'absolute', color:'white', top: height*.14, right: width*.02,}} key={c.id}>{c.store}</Text>)}
    </>
    )
}

const Login = () => {
  const {width, height} = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [pwd, setPWD] = useState('');
  const [f_name, setF_Name] = useState('');
  const [l_name, setL_Name] = useState('');
  
  const REGISTER_MUTATION = gql`
  mutation RegisterUser(
    $email: String!
    $password: String!
    $firstName: String!
    $lastName: String!
  ) {
    register(
      email: $email
      password: $password
      firstName: $firstName
      lastName: $lastName
    ) {
      success
      errors
      token
      user {
        id
        email
        firstName
      }
    }
  }
`;

  const LOGIN_MUTATION = gql`
  mutation TokenAuth(
    $email: String!
    $password: String!
  ) {
    tokenAuth(
      email: $email
      password: $password
    ) {
      token
      payload
      refreshToken
    }
  }
`;

  const GET_SELF = gql `
  query GetSelf{
    me{
      id
      email
      firstName
      lastName
      fullName
    }
  }
`;

  const [getSelf] = useLazyQuery(GET_SELF);
  
  const [loginUser] = useMutation(LOGIN_MUTATION, {
    onCompleted: async (data) => {
      console.log('inside loginUser')
      console.log('Login response:', data);
      if (data.tokenAuth?.token) {
        try{
        await SecureStore.setItemAsync('auth_token', data.tokenAuth.token);
        const {data: ME} = await getSelf();
        await login(ME.me);
        console.log('login_success:', ME);
      } catch(error) {
        console.log('Error in login flow:', error);
      }
    }
  }
})

  const [registerUser] = useMutation(REGISTER_MUTATION, {
    onCompleted: async (data) => {
      console.log('inside registerUser')
      if (data.register.success) {
        await login(data.register.user, {token: data.register.token});
        console.log('reg_success:', data)
      } else {
        console.log('Registration errors:', data.register.errors);
      }
    }
  });

const handleLogin = () => {
  console.log('inside handleLogin')
  loginUser({
    variables: {
      email: email,
      password: pwd,
    }
  })
};

  const handleRegister = () => {
    console.log('inside handleRegister')
    registerUser({
      variables: {
        email: email,
        password: pwd,
        firstName: f_name,
        lastName: l_name,
      }
    });
  };
  
  const hour = new Date().getHours();
  const { isAuthenticated, currentUser, logout, login } = useAuth();
  const [newUser, setNewUser] = useState(false);
  const [modOpen, setModOpen] = useState(false);
  const [empty, setEmpty] = useState(false);
  
  const [errorsObj, setErrors] = useState({
    email: null,
    password: null,
    'first name': null,
    'last name': null,
  });
  const handleFieldError = (fieldName, error) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName]: error,
    }));
  };
  const hasErrors = Object.values(errorsObj).some(error => error !== null) || empty;
  
  useEffect(() => {
    if(!newUser && !email || !newUser && !pwd){
      setEmpty(true);
    } else if(newUser && !email || newUser && !pwd || newUser && !f_name || newUser && !l_name){
      setEmpty(true);
    } else {
      setEmpty(false);
    }
  }, [email,pwd,f_name,l_name])
  
  const bottomSheetRef = useRef<BottomSheet>(null);
  // const snapPoints = useMemo(() => ['25%', '50%', '70%'], []);
  
  const handleSheetChanges = useCallback((index: number) => {
    console.log('handleSheetChanges', index);
  }, []);
  
  const openBottomSheet = () => {
    bottomSheetRef.current?.expand();
  };
  
  const closeBottomSheet = () => {
    bottomSheetRef.current?.close();
  };
  
  const loginPress = () => {
    // setModOpen(!modOpen);
    openBottomSheet()
  }
  
  return(
    <>
    <Pressable onPress={() => loginPress()} style={[styles.login, {top:height*.085, left: 5,}]}>
      <Text style={{ color: 'white', fontSize: 16, fontWeight: currentUser ? 'normal' : 'bold',}}>{currentUser ? `Hello, ${currentUser.firstName}` : 'Login'}</Text>
    </Pressable>
    <BottomSheet
        ref={bottomSheetRef}
        index={-1} // Start closed
        onChange={handleSheetChanges}
        enablePanDownToClose={true}
        backgroundStyle={{ backgroundColor: '#1a1a1a' }}
        handleIndicatorStyle={{ backgroundColor: 'white' }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
      >
      <BottomSheetView style={styles.bottomSheetContent}>
                     { isAuthenticated ? (
                      <>
                      <Text style={{fontSize: 20, fontWeight: 'bold', color: 'white', textDecorationLine: 'underline'}}> {hour < 12 ? `Good Morning ${currentUser.firstName}` : hour > 11 && hour < 17 ? `Good Afternoon ${currentUser.firstName}` : `Good Evening ${currentUser.firstName}` }</Text>
                      <Pressable style={{position: 'absolute', left: 10, bottom: 15, padding: 5, borderColor: 'white', borderWidth: .5, borderRadius: 20}} onPress={ async () => await logout() }><Text style={{color: 'white'}}>Logout?</Text></Pressable>
                      </>
                      ) : (
                        <>
                      <Text style={{fontSize: 20, fontWeight: 'bold', color: 'white', textDecorationLine: 'underline'}}>{ newUser ? 'Create Profile' : 'Login'}</Text>
                        <View style={{flexDirection: 'row', alignItems: 'center', }}>
                          <LabelInput label={'Email Address'} onError={(error) => handleFieldError('email', error)} inputMode={'email'} onChangeText={(inp) => setEmail(inp)} value={email} style={{width: width*.8, height: 45, backgroundColor:'white', marginVertical: 10,}}/>
                        </View>
                        <View style={{flexDirection: 'row', alignItems: 'center',}}>
                          <LabelInput label={'Password'} onError={(error) => handleFieldError('password', error)} secureTextEntry={true} onChangeText={(inp) => setPWD(inp)} value={pwd} style={{width: width*.8, height: 45, backgroundColor:'white', marginVertical: 10,}}/>
                        </View>
                        
                        { !newUser ? ( 
                          <>
                          <Pressable disabled={hasErrors} onPress={() => {handleLogin(); alert('not disabled'); setEmail(''); setPWD(''); setF_Name(''); setL_Name('')}} style={{ paddingVertical: 8, paddingHorizontal: 20, marginTop: 10, marginBottom: 10, borderWidth: 1, borderColor: 'white', borderRadius: 20}}><Text style={{color: 'white'}}>Login</Text></Pressable>
                          <Pressable onPress={() => setNewUser(true)}><Text style={{color: 'white'}}>New User?</Text></Pressable> 
                          </>
                        ) : (
                        <>
                        <View style={{flexDirection: 'row', alignItems: 'center',}}>
                          <LabelInput label={'First Name'} onError={(error) => handleFieldError('first name', error)} onChangeText={(inp) => setF_Name(inp)} value={f_name} style={{width: width*.8, height: 45, backgroundColor:'white', marginVertical: 10,}}/>
                        </View>
                        <View style={{flexDirection: 'row', alignItems: 'center',}}>
                          <LabelInput label={'Last Name'} onError={(error) => handleFieldError('last name', error)} onChangeText={(inp) => setL_Name(inp)} value={l_name} onSubmitEditing={() => { !hasErrors && handleRegister(); setNewUser(false); setEmail(''); setPWD(''); setF_Name(''); setL_Name('') }} style={{width: width*.8, height: 45, backgroundColor:'white', marginVertical: 10,}}/>
                        </View>
                        <Pressable disabled={hasErrors} onPress={() => {handleRegister(); alert('not disabled'); setNewUser(false); setEmail(''); setPWD(''); setF_Name(''); setL_Name('')}} style={{ paddingVertical: 8, paddingHorizontal: 20, marginTop: 10, marginBottom: 10, borderWidth: 1, borderColor: 'white', borderRadius: 20}}><Text style={{color: 'white'}}>Create</Text></Pressable>
                        <Pressable onPress={() => setNewUser(false)}><Text style={{color: 'white'}}>Login?</Text></Pressable>
                        </>
                        )}
                         </>)
                     }
        </BottomSheetView>
        </BottomSheet>
    </>
    )
  }


const HomeScreen = () => {
  const {height, width} = useWindowDimensions();
  const [dismissed, setDismiss] = useState(false);
  
  const passUp = () => {
    setDismiss(false)
  }
  
  const CondRender = () => {
  const {city} = useContext(CityContext);
  const {changeAddr} = useContext(AddrContext);
    
    return(
        city && city.length > 1 && (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', position: 'absolute', width: 150, top: height*.2, left: width*.5 - 75,}}>
          <View style={{ width: '100%', borderRadius:5, backgroundColor: '#163447ce', }}>
            <Text style={{textAlign: 'center', color:'#48beff', textDecorationLine: 'underline', fontWeight: 'bold', }}>Choose Location</Text>
            {city.map(i => <Pressable onPress={() => {changeAddr(i.address); setDismiss(true)}} key={i.id}><Text style={{textAlign: 'center', color: '#ffffff', lineHeight: 25,}} key={i.id}>{i.address}</Text></Pressable>)}
          </View>
        </View>
        )
    )
  }
  
  return (
    <GestureHandlerRootView style={[styles.container,]}>
    <TouchableWithoutFeedback onPress={() => {Keyboard.dismiss(); setDismiss(true)}} style={{zIndex:5}}>
    <ApolloProvider client={client}>
    <View style={{flex:1}}>
      <LinearGradient
        colors={['#502303d2', '#25ec2900']}
        
      >
      <Logo width={width} height={height * .12}/>
      </LinearGradient>
      <AuthProvider>
      <Login/>
      </AuthProvider>
      <CityProvider>
      <AddrProvider>
      <YourAddr/>
      <View style={[styles.loc,]}>
        <MenuButton style={styles.menu_button} data={DATA} passUp={passUp}/>
      </View>
      {!dismissed && <CondRender style={{zIndex: 20,}}/>}
      </AddrProvider>
      </CityProvider>
    </View>
    </ApolloProvider>
    </TouchableWithoutFeedback>
    </GestureHandlerRootView>
  );
};



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'flex-start',
    
  },
  login: {
    position: 'absolute',
    
  },
  loc: {
    bottom: 25,
    position: 'relative',
    left: 290,
  },
  pointer: {
    position: 'absolute',
    alignSelf: 'flex-start',
    left: 48,
  },
  menu_arrow: {
    position: 'absolute',
    alignSelf: 'flex-start',
    top: 12,
    
    
  },
  menu_button: {
    
    
  },
  menu_panel: {
    position: 'relative',
    backgroundColor: '#c60000',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    top: 1,
    left: -290,
    overflow: 'hidden',
  },
  store_search: {
    backgroundColor: '#ffffff',
    borderRadius: 4,
    position: 'absolute',
    top: 18,
    borderColor: 'black',
    borderWidth: 1,
    paddingVertical: 7,
    fontWeight: 'bold',
    elevation: 15,
  },
  store_list: {
    position: 'relative',
    flexDirection: 'row',
    top: 21,
    left: 115,
  },
  bottomSheetContent: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
});

export default HomeScreen;

