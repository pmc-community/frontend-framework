# to create a HOC
1. define the props for the HOC in props folder (for MUI there is a dedicated sub-folder, just in case if future CSS libs will be used)
2. define the HOC creattion function in helpers/HOCBuilder.jsx 
3. create and export the HOC in hoc/mui/<whatever-name>.jsx file (if you want to use a custom class to additional style the HOC, use a customClass parameter, see the HOC export hoc/mui/buttons/hoc-buttons.jsx)

# to create the customClass
1. add the needed CSS props in styles/root.scss (if not there yet)
2. define a mixin for your class (kind of primitive type for the future class) in styles/classes. can be in a new scss file or inside an existing one (for example, boxes or similar are containers and it makes sense to be defined in containers.scss)
3. define a generic class generator in styles/generic
4. generate the class in styles/components. this will use the class generator and will generate classes having the CSS props (through the mixin) for all class names provided in the array of required class names

# to use a customClass in a HOC
1. import the scss class generator (see point 4 above) in hoc/mui/<whatever-name>.jsx file.
2. in hoc/mui/<whatever-name>.jsx, for the desired HOC creation function use one of the class names generated (see point 4 above) as parameter (see the HOC export hoc/mui/buttons/hoc-buttons.jsx)
