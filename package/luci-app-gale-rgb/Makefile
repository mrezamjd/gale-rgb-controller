include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-gale-rgb
PKG_VERSION:=2.1.0
PKG_RELEASE:=1

PKG_LICENSE:=GPL-3.0-or-later
PKG_MAINTAINER:=Gale RGB

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-gale-rgb
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Gale RGB Controller
  DEPENDS:=+luci-base +rpcd +rpcd-mod-ucode +ucode-mod-uci
  PKGARCH:=all
endef

define Package/luci-app-gale-rgb/description
 LuCI RGB LED controller for Google WiFi (Gale).
endef

define Package/luci-app-gale-rgb/conffiles
/etc/config/gale-rgb
/etc/apk/repositories.d/gale-rgb.list
endef

define Package/luci-app-gale-rgb/install
	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) ./files/gale-rgb.config $(1)/etc/config/gale-rgb
	$(INSTALL_DIR) $(1)/etc/apk/keys
	$(INSTALL_DATA) ./files/etc/apk/keys/gale-rgb-repo.pem $(1)/etc/apk/keys/gale-rgb-repo.pem
	$(INSTALL_DIR) $(1)/etc/apk/repositories.d
	$(INSTALL_DATA) ./files/etc/apk/repositories.d/gale-rgb.list $(1)/etc/apk/repositories.d/gale-rgb.list
	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) ./files/etc/init.d/gale-rgb $(1)/etc/init.d/gale-rgb
	$(INSTALL_DIR) $(1)/etc/uci-defaults
	$(INSTALL_BIN) ./files/etc/uci-defaults/90-gale-rgb $(1)/etc/uci-defaults/90-gale-rgb
	$(INSTALL_DIR) $(1)/usr/sbin
	$(INSTALL_BIN) ./files/usr-sbin-gale-rgb-scheduler $(1)/usr/sbin/gale-rgb-scheduler
	$(INSTALL_DIR) $(1)/usr/share/luci/menu.d
	$(INSTALL_DATA) ./files/luci-app-gale-rgb.json $(1)/usr/share/luci/menu.d/
	$(INSTALL_DIR) $(1)/usr/share/rpcd/acl.d
	$(INSTALL_DATA) ./files/luci-app-gale-rgb-acl.json $(1)/usr/share/rpcd/acl.d/luci-app-gale-rgb.json
	$(INSTALL_DIR) $(1)/usr/share/rpcd/ucode
	$(INSTALL_DATA) ./files/gale_rgb.uc $(1)/usr/share/rpcd/ucode/
	$(INSTALL_DIR) $(1)/www/luci-static/resources/view
	$(INSTALL_DATA) ./files/gale_rgb.js $(1)/www/luci-static/resources/view/
endef

define Package/luci-app-gale-rgb/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/rpcd reload 2>/dev/null || /etc/init.d/rpcd restart
	/etc/init.d/gale-rgb enable 2>/dev/null || true
	/etc/init.d/gale-rgb restart 2>/dev/null || true
	/etc/init.d/uhttpd reload 2>/dev/null || true
}
exit 0
endef

define Package/luci-app-gale-rgb/prerm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/gale-rgb stop 2>/dev/null || true
	/etc/init.d/gale-rgb disable 2>/dev/null || true
}
exit 0
endef

define Package/luci-app-gale-rgb/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/rpcd reload 2>/dev/null || /etc/init.d/rpcd restart
	/etc/init.d/uhttpd reload 2>/dev/null || true
}
exit 0
endef

Build/Compile:=:

$(eval $(call BuildPackage,luci-app-gale-rgb))
